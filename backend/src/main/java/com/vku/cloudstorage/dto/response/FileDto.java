package com.vku.cloudstorage.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class FileDto {
    private String id;
    private String name;
    private String type;
    private Long size;
    private String mimeType;
    private String parentId;
    private String path;
    private boolean isShared;
    private boolean isFavorite;
    private boolean isStarred;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String thumbnailUrl;
    private String previewUrl;
}
