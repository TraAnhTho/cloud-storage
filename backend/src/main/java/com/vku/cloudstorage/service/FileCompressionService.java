package com.vku.cloudstorage.service;

import com.vku.cloudstorage.dto.response.CompressionResultDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Set;
import java.util.zip.Deflater;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import java.util.zip.ZipInputStream;

/**
 * Service nén file thông minh.
 * AI phân tích nội dung file và tự động chọn chiến lược nén tối ưu.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class FileCompressionService {

    private final ImageAnalysisService imageAnalysisService;

    // Các extension file đã nén — không nén thêm
    private static final Set<String> COMPRESSED_EXTENSIONS = Set.of(
            "zip", "rar", "7z", "gz", "bz2", "xz", "tar.gz", "tgz",
            "jar", "war", "ear"
    );

    // Các MIME type ảnh được hỗ trợ
    private static final Set<String> IMAGE_MIME_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/bmp",
            "image/tiff", "image/webp", "image/gif"
    );

    /**
     * Nén file thông minh — AI tự phân tích và chọn chiến lược.
     * 
     * @return CompressionResult chứa file đã nén + metadata
     */
    public CompressionResult smartCompress(MultipartFile file) throws IOException {
        String fileName = file.getOriginalFilename();
        String mimeType = file.getContentType();
        long originalSize = file.getSize();
        byte[] originalBytes = file.getBytes();

        return smartCompress(originalBytes, fileName, mimeType, originalSize);
    }

    public CompressionResult smartCompress(byte[] originalBytes, String fileName, String mimeType, long originalSize) throws IOException {
        log.info("Smart compress: file={}, mimeType={}, size={}", fileName, mimeType, originalSize);

        // 1. Kiểm tra file đã nén chưa
        if (isAlreadyCompressed(fileName)) {
            log.info("File đã được nén, skip: {}", fileName);
            return CompressionResult.builder()
                    .compressedBytes(originalBytes)
                    .outputFileName(fileName)
                    .metadata(CompressionResultDTO.builder()
                            .fileName(fileName)
                            .fileType("ARCHIVE")
                            .mimeType(mimeType)
                            .originalSize(originalSize)
                            .compressedSize(originalSize)
                            .compressionRatio(0)
                            .alreadyCompressed(true)
                            .aiStrategy("File đã được nén sẵn (" + getExtension(fileName) + "). Không thể nén thêm.")
                            .build())
                    .build();
        }

        // 2. Xử lý theo loại file
        if (isImage(mimeType)) {
            return compressImage(originalBytes, fileName, mimeType, originalSize);
        } else if (isOpenXmlDocument(fileName, mimeType)) {
            return compressOpenXmlDocument(originalBytes, fileName, mimeType, originalSize);
        } else {
            return compressGenericFile(originalBytes, fileName, mimeType, originalSize);
        }
    }

    /**
     * Nén ảnh thông minh — AI phân tích rồi áp dụng nén tối ưu.
     */
    private CompressionResult compressImage(byte[] imageBytes, String fileName, String mimeType, long originalSize) throws IOException {
        // AI phân tích ảnh
        CompressionResultDTO.ImageAnalysis analysis = imageAnalysisService.analyzeImage(imageBytes, mimeType);

        BufferedImage image = ImageIO.read(new ByteArrayInputStream(imageBytes));
        if (image == null) {
            log.warn("Không đọc được ảnh, fallback sang nén ZIP: {}", fileName);
            return compressGenericFile(imageBytes, fileName, mimeType, originalSize);
        }

        byte[] compressedBytes;
        String outputFileName;
        String strategy;

        if (analysis.isHasTransparency()) {
            // PNG có transparency → giữ PNG, optimize
            compressedBytes = optimizePng(image);
            outputFileName = changeExtension(fileName, "png");
            strategy = "Giữ format PNG (có transparency). Tối ưu hóa lossless.";
        } else if (isPng(mimeType) || isBmp(mimeType) || isTiff(mimeType)) {
            // PNG/BMP/TIFF không transparency → convert sang JPEG
            double quality = analysis.getRecommendedQuality() / 100.0;
            compressedBytes = compressToJpeg(image, quality);
            outputFileName = changeExtension(fileName, "jpg");
            strategy = String.format("Chuyển %s → JPEG, nén quality %d%%. %s",
                    getExtension(fileName).toUpperCase(), analysis.getRecommendedQuality(), analysis.getSuggestion());
        } else {
            // JPEG → re-compress
            double quality = analysis.getRecommendedQuality() / 100.0;
            compressedBytes = compressToJpeg(image, quality);
            outputFileName = fileName;
            strategy = String.format("Nén JPEG quality %d%%. %s",
                    analysis.getRecommendedQuality(), analysis.getSuggestion());
        }

        long compressedSize = compressedBytes.length;
        double ratio = originalSize > 0 ? ((double)(originalSize - compressedSize) / originalSize) * 100 : 0;

        // Nếu file nén lớn hơn file gốc → trả file gốc
        if (compressedSize >= originalSize) {
            log.info("File nén không nhỏ hơn gốc, trả file gốc: {} ({}B >= {}B)", fileName, compressedSize, originalSize);
            return CompressionResult.builder()
                    .compressedBytes(imageBytes)
                    .outputFileName(fileName)
                    .metadata(CompressionResultDTO.builder()
                            .fileName(fileName)
                            .fileType("IMAGE")
                            .mimeType(mimeType)
                            .originalSize(originalSize)
                            .compressedSize(originalSize)
                            .compressionRatio(0)
                            .alreadyCompressed(true)
                            .aiStrategy("Ảnh đã được tối ưu sẵn, không thể nén thêm mà vẫn giữ chất lượng.")
                            .imageAnalysis(analysis)
                            .build())
                    .build();
        }

        log.info("Nén ảnh thành công: {} → {} (giảm {:.1f}%)", fileName, outputFileName, ratio);

        return CompressionResult.builder()
                .compressedBytes(compressedBytes)
                .outputFileName(outputFileName)
                .metadata(CompressionResultDTO.builder()
                        .fileName(fileName)
                        .fileType("IMAGE")
                        .mimeType(mimeType)
                        .originalSize(originalSize)
                        .compressedSize(compressedSize)
                        .compressionRatio(Math.round(ratio * 10.0) / 10.0)
                        .alreadyCompressed(false)
                        .aiStrategy(strategy)
                        .imageAnalysis(analysis)
                        .build())
                .build();
    }

    /**
     * Nén file thường (PDF, DOCX, video...) bằng ZIP DEFLATE.
     */
    private CompressionResult compressGenericFile(byte[] fileBytes, String fileName, String mimeType, long originalSize) throws IOException {
        String fileType = detectFileType(mimeType, fileName);
        
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ZipOutputStream zos = new ZipOutputStream(baos)) {
            zos.setLevel(Deflater.BEST_COMPRESSION);
            ZipEntry entry = new ZipEntry(fileName);
            zos.putNextEntry(entry);
            zos.write(fileBytes);
            zos.closeEntry();
        }

        byte[] compressedBytes = baos.toByteArray();
        long compressedSize = compressedBytes.length;
        double ratio = originalSize > 0 ? ((double)(originalSize - compressedSize) / originalSize) * 100 : 0;

        String strategy;
        if (ratio > 5) {
            strategy = String.format("Nén %s bằng ZIP DEFLATE (mức cao nhất). Giảm %.1f%% kích thước.", fileType, ratio);
        } else {
            strategy = String.format("File %s đã được nén tối ưu sẵn. ZIP DEFLATE chỉ giảm thêm %.1f%%.", fileType, Math.max(0, ratio));
        }

        // Nếu nén không hiệu quả (< 1%) → trả file gốc trong zip
        String outputFileName = fileName + ".zip";

        log.info("Nén file thường: {} → {} (giảm {:.1f}%)", fileName, outputFileName, ratio);

        return CompressionResult.builder()
                .compressedBytes(compressedBytes)
                .outputFileName(outputFileName)
                .metadata(CompressionResultDTO.builder()
                        .fileName(fileName)
                        .fileType(fileType)
                        .mimeType(mimeType)
                        .originalSize(originalSize)
                        .compressedSize(compressedSize)
                        .compressionRatio(Math.max(0, Math.round(ratio * 10.0) / 10.0))
                        .alreadyCompressed(false)
                        .aiStrategy(strategy)
                        .build())
                .build();
    }

    /**
     * Nén ảnh sang JPEG với quality chỉ định.
     */
    private byte[] compressToJpeg(BufferedImage image, double quality) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        // Loại bỏ alpha channel nếu có (JPEG không hỗ trợ)
        BufferedImage rgbImage = image;
        if (image.getType() == BufferedImage.TYPE_4BYTE_ABGR ||
            image.getType() == BufferedImage.TYPE_INT_ARGB) {
            rgbImage = new BufferedImage(image.getWidth(), image.getHeight(), BufferedImage.TYPE_INT_RGB);
            rgbImage.createGraphics().drawImage(image, 0, 0, java.awt.Color.WHITE, null);
        }

        Thumbnails.of(rgbImage)
                .scale(1.0)
                .outputQuality(quality)
                .outputFormat("jpg")
                .toOutputStream(baos);

        return baos.toByteArray();
    }

    /**
     * Tối ưu hóa ảnh PNG (giữ transparency).
     */
    private byte[] optimizePng(BufferedImage image) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(image, "png", baos);
        return baos.toByteArray();
    }

    // ============ Utility methods ============

    private boolean isAlreadyCompressed(String fileName) {
        if (fileName == null) return false;
        String ext = getExtension(fileName).toLowerCase();
        return COMPRESSED_EXTENSIONS.contains(ext);
    }

    private boolean isImage(String mimeType) {
        return mimeType != null && IMAGE_MIME_TYPES.contains(mimeType.toLowerCase());
    }

    private boolean isPng(String mimeType) {
        return mimeType != null && mimeType.toLowerCase().contains("png");
    }

    private boolean isBmp(String mimeType) {
        return mimeType != null && mimeType.toLowerCase().contains("bmp");
    }

    private boolean isTiff(String mimeType) {
        return mimeType != null && mimeType.toLowerCase().contains("tiff");
    }

    private String getExtension(String fileName) {
        if (fileName == null || !fileName.contains(".")) return "";
        return fileName.substring(fileName.lastIndexOf('.') + 1);
    }

    private String changeExtension(String fileName, String newExt) {
        if (fileName == null || !fileName.contains(".")) return fileName + "." + newExt;
        return fileName.substring(0, fileName.lastIndexOf('.')) + "." + newExt;
    }

    private String detectFileType(String mimeType, String fileName) {
        if (mimeType == null) return "OTHER";
        String mime = mimeType.toLowerCase();
        if (mime.startsWith("image/")) return "IMAGE";
        if (mime.startsWith("video/")) return "VIDEO";
        if (mime.startsWith("audio/")) return "AUDIO";
        if (mime.contains("pdf") || mime.contains("document") || mime.contains("spreadsheet")
                || mime.contains("presentation") || mime.contains("text")
                || mime.contains("msword") || mime.contains("officedocument")) {
            return "DOCUMENT";
        }
        if (mime.contains("zip") || mime.contains("rar") || mime.contains("7z")
                || mime.contains("gzip") || mime.contains("tar")) {
            return "ARCHIVE";
        }
        return "OTHER";
    }

    private boolean isOpenXmlDocument(String fileName, String mimeType) {
        if (fileName != null) {
            String ext = getExtension(fileName).toLowerCase();
            if (ext.equals("docx") || ext.equals("pptx") || ext.equals("xlsx")) {
                return true;
            }
        }
        if (mimeType != null) {
            String mime = mimeType.toLowerCase();
            if (mime.contains("officedocument") || mime.contains("wordprocessingml") ||
                mime.contains("presentationml") || mime.contains("spreadsheetml")) {
                return true;
            }
        }
        return false;
    }

    private CompressionResult compressOpenXmlDocument(byte[] fileBytes, String fileName, String mimeType, long originalSize) throws IOException {
        ByteArrayInputStream bais = new ByteArrayInputStream(fileBytes);
        ZipInputStream zis = new ZipInputStream(bais);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ZipOutputStream zos = new ZipOutputStream(baos);
        zos.setLevel(Deflater.BEST_COMPRESSION);

        ZipEntry entry;
        byte[] buffer = new byte[4096];
        int compressedImagesCount = 0;
        long totalSavedBytes = 0;

        while ((entry = zis.getNextEntry()) != null) {
            String entryName = entry.getName();
            
            boolean isMediaImage = entryName.toLowerCase().contains("/media/") && 
                    (entryName.toLowerCase().endsWith(".png") || 
                     entryName.toLowerCase().endsWith(".jpg") || 
                     entryName.toLowerCase().endsWith(".jpeg") || 
                     entryName.toLowerCase().endsWith(".gif") || 
                     entryName.toLowerCase().endsWith(".bmp"));

            ZipEntry newEntry = new ZipEntry(entryName);
            zos.putNextEntry(newEntry);

            if (isMediaImage) {
                ByteArrayOutputStream entryBytesOS = new ByteArrayOutputStream();
                int len;
                while ((len = zis.read(buffer)) > 0) {
                    entryBytesOS.write(buffer, 0, len);
                }
                byte[] originalImageBytes = entryBytesOS.toByteArray();
                
                try {
                    byte[] compressedImageBytes = compressImageInDocument(originalImageBytes, entryName);
                    if (compressedImageBytes != null && compressedImageBytes.length < originalImageBytes.length) {
                        zos.write(compressedImageBytes);
                        compressedImagesCount++;
                        totalSavedBytes += (originalImageBytes.length - compressedImageBytes.length);
                        log.info("Compressed document image {}: {} -> {} bytes", entryName, originalImageBytes.length, compressedImageBytes.length);
                    } else {
                        zos.write(originalImageBytes);
                    }
                } catch (Exception e) {
                    log.error("Lỗi khi nén ảnh {} trong document, giữ nguyên ảnh gốc: {}", entryName, e.getMessage());
                    zos.write(originalImageBytes);
                }
            } else {
                int len;
                while ((len = zis.read(buffer)) > 0) {
                    zos.write(buffer, 0, len);
                }
            }
            zos.closeEntry();
            zis.closeEntry();
        }
        
        zos.close();
        zis.close();

        byte[] compressedBytes = baos.toByteArray();
        long compressedSize = compressedBytes.length;
        double ratio = originalSize > 0 ? ((double)(originalSize - compressedSize) / originalSize) * 100 : 0;

        String fileType = getExtension(fileName).toUpperCase();
        if (fileType.isEmpty()) fileType = "DOCUMENT";

        String strategy;
        boolean alreadyCompressed = false;
        byte[] finalBytes;
        long finalSize;
        double finalRatio;

        if (compressedImagesCount > 0 && compressedSize < originalSize && ratio >= 1.0) {
            strategy = String.format("AI tìm thấy và nén tối ưu %d hình ảnh bên trong tài liệu. Giảm %.1f%% kích thước.", 
                    compressedImagesCount, ratio);
            finalBytes = compressedBytes;
            finalSize = compressedSize;
            finalRatio = Math.round(ratio * 10.0) / 10.0;
        } else {
            strategy = String.format("Tài liệu %s đã được tối ưu sẵn (hoặc không chứa hình ảnh dung lượng lớn). Không nén thêm.", fileType);
            finalBytes = fileBytes;
            finalSize = originalSize;
            finalRatio = 0;
            alreadyCompressed = true;
        }

        log.info("Nén OpenXML document: {} -> {} bytes (giảm {}%)", fileName, finalSize, finalRatio);

        return CompressionResult.builder()
                .compressedBytes(finalBytes)
                .outputFileName(fileName)
                .metadata(CompressionResultDTO.builder()
                        .fileName(fileName)
                        .fileType("DOCUMENT")
                        .mimeType(mimeType)
                        .originalSize(originalSize)
                        .compressedSize(finalSize)
                        .compressionRatio(finalRatio)
                        .alreadyCompressed(alreadyCompressed)
                        .aiStrategy(strategy)
                        .build())
                .build();
    }

    private byte[] compressImageInDocument(byte[] imageBytes, String entryName) throws IOException {
        String ext = "";
        int dotIndex = entryName.lastIndexOf('.');
        if (dotIndex >= 0) {
            ext = entryName.substring(dotIndex + 1).toLowerCase();
        }
        
        BufferedImage image = ImageIO.read(new ByteArrayInputStream(imageBytes));
        if (image == null) {
            return imageBytes;
        }

        int width = image.getWidth();
        int height = image.getHeight();
        
        double scale = 1.0;
        int maxDimension = 1600;
        if (width > maxDimension || height > maxDimension) {
            scale = (double) maxDimension / Math.max(width, height);
        }

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        if (ext.equals("png")) {
            if (scale < 1.0) {
                Thumbnails.of(image)
                        .scale(scale)
                        .outputFormat("png")
                        .toOutputStream(baos);
            } else {
                ImageIO.write(image, "png", baos);
            }
        } else if (ext.equals("jpg") || ext.equals("jpeg")) {
            Thumbnails.of(image)
                    .scale(scale)
                    .outputQuality(0.75)
                    .outputFormat("jpg")
                    .toOutputStream(baos);
        } else {
            return imageBytes;
        }

        byte[] result = baos.toByteArray();
        return result.length < imageBytes.length ? result : imageBytes;
    }

    /**
     * Inner class chứa kết quả nén (bytes + metadata).
     */
    @lombok.Data
    @lombok.Builder
    @lombok.AllArgsConstructor
    public static class CompressionResult {
        private byte[] compressedBytes;
        private String outputFileName;
        private CompressionResultDTO metadata;
    }
}
