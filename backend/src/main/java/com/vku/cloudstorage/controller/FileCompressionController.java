package com.vku.cloudstorage.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vku.cloudstorage.dto.response.CompressionResultDTO;
import com.vku.cloudstorage.service.FileCompressionService;
import com.vku.cloudstorage.service.FileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * Controller xử lý nén file thông minh với AI.
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
public class FileCompressionController {

    private final FileCompressionService fileCompressionService;
    private final FileService fileService;
    private final ObjectMapper objectMapper;

    /**
     * Nén file thông minh — AI tự phân tích nội dung và nén tối ưu.
     * 
     * Trả về file đã nén (binary) + metadata trong response headers.
     */
    @PostMapping("/compress")
    public ResponseEntity<byte[]> smartCompress(@RequestParam("file") MultipartFile file) {
        try {
            log.info("Nhận yêu cầu nén file: name={}, size={}, type={}",
                    file.getOriginalFilename(), file.getSize(), file.getContentType());

            if (file.isEmpty()) {
                return ResponseEntity.badRequest().build();
            }

            // AI phân tích + nén
            FileCompressionService.CompressionResult result = fileCompressionService.smartCompress(file);
            CompressionResultDTO metadata = result.getMetadata();

            // Chờ người dùng tự ấn Lưu vào Drive ở Frontend


            // Serialize metadata sang JSON để gửi trong header
            String metadataJson = objectMapper.writeValueAsString(metadata);

            // Build response
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentLength(result.getCompressedBytes().length);
            
            // Tên file output — encode UTF-8
            String encodedFileName = URLEncoder.encode(result.getOutputFileName(), StandardCharsets.UTF_8)
                    .replace("+", "%20");
            headers.setContentDisposition(
                    ContentDisposition.attachment()
                            .filename(result.getOutputFileName(), StandardCharsets.UTF_8)
                            .build()
            );

            // Custom headers chứa metadata AI analysis
            headers.set("X-Original-Size", String.valueOf(metadata.getOriginalSize()));
            headers.set("X-Compressed-Size", String.valueOf(metadata.getCompressedSize()));
            headers.set("X-Compression-Ratio", String.valueOf(metadata.getCompressionRatio()));
            headers.set("X-File-Type", metadata.getFileType());
            headers.set("X-AI-Strategy", URLEncoder.encode(metadata.getAiStrategy(), StandardCharsets.UTF_8));
            headers.set("X-Already-Compressed", String.valueOf(metadata.isAlreadyCompressed()));
            headers.set("X-Compression-Metadata", URLEncoder.encode(metadataJson, StandardCharsets.UTF_8));

            // Expose custom headers cho frontend
            headers.setAccessControlExposeHeaders(java.util.List.of(
                    "X-Original-Size", "X-Compressed-Size", "X-Compression-Ratio",
                    "X-File-Type", "X-AI-Strategy", "X-Already-Compressed",
                    "X-Compression-Metadata", "Content-Disposition"
            ));

            log.info("Nén thành công: {} → {} (giảm {}%)",
                    file.getOriginalFilename(), result.getOutputFileName(), metadata.getCompressionRatio());

            return new ResponseEntity<>(result.getCompressedBytes(), headers, HttpStatus.OK);

        } catch (Exception e) {
            log.error("Lỗi nén file: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
