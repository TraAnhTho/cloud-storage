package com.vku.cloudstorage.service;

import com.vku.cloudstorage.dto.response.CompressionResultDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/**
 * AI Service phân tích chất lượng hình ảnh.
 * Sử dụng Java ImageIO + thuật toán phân tích edge detection
 * để đánh giá mức chi tiết và đề xuất quality nén tối ưu.
 */
@Slf4j
@Service
public class ImageAnalysisService {

    /**
     * Phân tích ảnh và trả về kết quả đánh giá AI.
     */
    public CompressionResultDTO.ImageAnalysis analyzeImage(byte[] imageBytes, String mimeType) {
        try {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(imageBytes));
            if (image == null) {
                log.warn("Không thể đọc ảnh để phân tích");
                return getDefaultAnalysis();
            }

            int width = image.getWidth();
            int height = image.getHeight();
            String resolution = width + "x" + height;
            int totalPixels = width * height;

            // 1. Tính color depth
            int colorDepth = image.getColorModel().getPixelSize();

            // 2. Kiểm tra transparency
            boolean hasTransparency = image.getColorModel().hasAlpha();

            // 3. Tính quality score dựa trên bytes per pixel ratio
            double bytesPerPixel = (double) imageBytes.length / totalPixels;
            int qualityScore = calculateQualityScore(bytesPerPixel, mimeType);

            // 4. Phân tích mức chi tiết bằng Sobel edge detection
            String detailLevel = analyzeDetailLevel(image);

            // 5. Đề xuất quality nén dựa trên phân tích
            int recommendedQuality = calculateRecommendedQuality(qualityScore, detailLevel, hasTransparency);

            // 6. Tạo suggestion tiếng Việt
            String suggestion = generateSuggestion(qualityScore, detailLevel, hasTransparency, resolution, recommendedQuality, mimeType);

            log.info("AI Analysis: resolution={}, qualityScore={}, detailLevel={}, hasTransparency={}, recommendedQuality={}",
                    resolution, qualityScore, detailLevel, hasTransparency, recommendedQuality);

            return CompressionResultDTO.ImageAnalysis.builder()
                    .resolution(resolution)
                    .qualityScore(qualityScore)
                    .detailLevel(detailLevel)
                    .hasTransparency(hasTransparency)
                    .colorDepth(colorDepth)
                    .recommendedQuality(recommendedQuality)
                    .suggestion(suggestion)
                    .build();

        } catch (IOException e) {
            log.error("Lỗi phân tích ảnh: {}", e.getMessage(), e);
            return getDefaultAnalysis();
        }
    }

    /**
     * Tính quality score (0-100) dựa trên bytes per pixel.
     * JPEG thường: 0.5-3.0 bytes/pixel tùy quality.
     * PNG: 1.0-4.0 bytes/pixel (lossless).
     */
    private int calculateQualityScore(double bytesPerPixel, String mimeType) {
        double score;
        if (mimeType != null && mimeType.contains("png")) {
            // PNG lossless — score dựa trên data density
            score = Math.min(100, (bytesPerPixel / 4.0) * 100);
        } else {
            // JPEG — bytes per pixel thấp = quality thấp
            if (bytesPerPixel >= 2.5) score = 95;
            else if (bytesPerPixel >= 1.5) score = 85;
            else if (bytesPerPixel >= 0.8) score = 70;
            else if (bytesPerPixel >= 0.4) score = 50;
            else score = 30;
        }
        return (int) Math.max(10, Math.min(100, score));
    }

    /**
     * Phân tích mức chi tiết ảnh bằng Sobel edge detection đơn giản.
     * Sample một phần ảnh để tối ưu performance.
     */
    private String analyzeDetailLevel(BufferedImage image) {
        int width = image.getWidth();
        int height = image.getHeight();

        // Sample ảnh — lấy tối đa 500x500 pixel để phân tích nhanh
        int sampleWidth = Math.min(width, 500);
        int sampleHeight = Math.min(height, 500);
        int stepX = Math.max(1, width / sampleWidth);
        int stepY = Math.max(1, height / sampleHeight);

        long edgeSum = 0;
        int sampleCount = 0;

        for (int y = 1; y < height - 1; y += stepY) {
            for (int x = 1; x < width - 1; x += stepX) {
                // Sobel operator - tính gradient
                int gx = getGrayValue(image, x + 1, y) - getGrayValue(image, x - 1, y);
                int gy = getGrayValue(image, x, y + 1) - getGrayValue(image, x, y - 1);
                int magnitude = (int) Math.sqrt(gx * gx + gy * gy);
                edgeSum += magnitude;
                sampleCount++;
            }
        }

        if (sampleCount == 0) return "MEDIUM";

        double avgEdge = (double) edgeSum / sampleCount;

        // Phân loại dựa trên average edge magnitude
        if (avgEdge > 25) return "HIGH";
        if (avgEdge > 12) return "MEDIUM";
        return "LOW";
    }

    /**
     * Lấy giá trị grayscale của pixel.
     */
    private int getGrayValue(BufferedImage image, int x, int y) {
        int rgb = image.getRGB(x, y);
        int r = (rgb >> 16) & 0xFF;
        int g = (rgb >> 8) & 0xFF;
        int b = rgb & 0xFF;
        return (int) (0.299 * r + 0.587 * g + 0.114 * b);
    }

    /**
     * Tính recommended quality dựa trên phân tích AI.
     */
    private int calculateRecommendedQuality(int qualityScore, String detailLevel, boolean hasTransparency) {
        if (hasTransparency) {
            // PNG với transparency — giữ nguyên format, chỉ optimize
            return 100; // signal to keep as PNG
        }

        int baseQuality;
        switch (detailLevel) {
            case "HIGH":
                baseQuality = 78;  // Nhiều chi tiết → nén nhẹ
                break;
            case "MEDIUM":
                baseQuality = 65;  // Chi tiết trung bình
                break;
            case "LOW":
                baseQuality = 45;  // Ít chi tiết (screenshot) → nén mạnh
                break;
            default:
                baseQuality = 70;
        }

        // Điều chỉnh theo quality score hiện tại
        if (qualityScore < 50) {
            // Ảnh đã quality thấp → không nén thêm nhiều
            baseQuality = Math.max(baseQuality, qualityScore - 5);
        }

        return Math.max(30, Math.min(95, baseQuality));
    }

    /**
     * Tạo mô tả chiến lược AI bằng tiếng Việt.
     */
    private String generateSuggestion(int qualityScore, String detailLevel, boolean hasTransparency,
                                       String resolution, int recommendedQuality, String mimeType) {
        StringBuilder sb = new StringBuilder();

        // Mô tả loại ảnh
        if (hasTransparency) {
            sb.append("Ảnh PNG có nền trong suốt. ");
            sb.append("Giữ nguyên format PNG để bảo toàn transparency, tối ưu hóa nén lossless.");
        } else {
            String detailDesc;
            switch (detailLevel) {
                case "HIGH":
                    detailDesc = "nhiều chi tiết phức tạp (phong cảnh, chân dung)";
                    break;
                case "MEDIUM":
                    detailDesc = "mức chi tiết trung bình";
                    break;
                case "LOW":
                    detailDesc = "ít chi tiết (screenshot, văn bản, màu đơn)";
                    break;
                default:
                    detailDesc = "chưa xác định";
            }

            sb.append(String.format("Ảnh %s với %s. ", resolution, detailDesc));

            if (qualityScore > 80) {
                sb.append(String.format("Chất lượng gốc cao (%d/100). ", qualityScore));
            } else if (qualityScore > 50) {
                sb.append(String.format("Chất lượng gốc trung bình (%d/100). ", qualityScore));
            } else {
                sb.append(String.format("Chất lượng gốc thấp (%d/100). ", qualityScore));
            }

            boolean isPng = mimeType != null && mimeType.contains("png");
            if (isPng) {
                sb.append(String.format("Chuyển PNG → JPEG và nén ở mức %d%% để giảm đáng kể kích thước.", recommendedQuality));
            } else {
                sb.append(String.format("Đề xuất nén ở mức %d%% để cân bằng chất lượng và kích thước.", recommendedQuality));
            }
        }

        return sb.toString();
    }

    private CompressionResultDTO.ImageAnalysis getDefaultAnalysis() {
        return CompressionResultDTO.ImageAnalysis.builder()
                .resolution("unknown")
                .qualityScore(70)
                .detailLevel("MEDIUM")
                .hasTransparency(false)
                .colorDepth(24)
                .recommendedQuality(70)
                .suggestion("Không thể phân tích chi tiết ảnh. Áp dụng nén mức trung bình.")
                .build();
    }
}
