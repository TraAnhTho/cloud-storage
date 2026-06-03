package com.vku.cloudstorage.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompressionResultDTO {
    private String fileName;
    private String fileType;        // IMAGE, DOCUMENT, VIDEO, ARCHIVE, OTHER
    private String mimeType;
    private long originalSize;
    private long compressedSize;
    private double compressionRatio; // phần trăm giảm (0-100)
    private String aiStrategy;      // mô tả chiến lược AI đã chọn (tiếng Việt)
    private boolean alreadyCompressed; // file đã nén rồi, không nén thêm được
    private ImageAnalysis imageAnalysis; // null nếu không phải ảnh

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ImageAnalysis {
        private String resolution;      // e.g. "3840x2160"
        private int qualityScore;       // 0-100
        private String detailLevel;     // HIGH, MEDIUM, LOW
        private boolean hasTransparency;
        private int colorDepth;         // bits
        private int recommendedQuality; // 0-100
        private String suggestion;      // mô tả tiếng Việt
    }
}
