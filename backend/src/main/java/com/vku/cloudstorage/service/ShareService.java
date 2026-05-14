package com.vku.cloudstorage.service;

import com.vku.cloudstorage.dto.response.FileDto;
import org.springframework.core.io.Resource;

public interface ShareService {
    String createShareLink(Long fileId, String password, Integer expiresHours, String username);
    FileDto accessSharedFile(String token, String password);
    Resource downloadSharedFile(String token, String password);
}
