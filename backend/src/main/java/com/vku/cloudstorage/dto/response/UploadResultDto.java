package com.vku.cloudstorage.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UploadResultDto {
    private boolean success;
    private FileDto file;
    private String message;
}
