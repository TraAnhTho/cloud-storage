package com.vku.cloudstorage.service.impl;

import com.vku.cloudstorage.dto.response.FileDto;
import com.vku.cloudstorage.entity.FileItem;
import com.vku.cloudstorage.entity.ShareLink;
import com.vku.cloudstorage.entity.User;
import com.vku.cloudstorage.repository.FileItemRepository;
import com.vku.cloudstorage.repository.ShareLinkRepository;
import com.vku.cloudstorage.repository.UserRepository;
import com.vku.cloudstorage.service.FileService;
import com.vku.cloudstorage.service.ShareService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ShareServiceImpl implements ShareService {

    private final ShareLinkRepository shareLinkRepository;
    private final FileItemRepository fileItemRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileService fileService;
    private final com.vku.cloudstorage.service.AzureBlobService azureBlobService;

    @Override
    @Transactional
    public String createShareLink(Long fileId, String password, Integer expiresHours, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        FileItem fileItem = fileItemRepository.findById(fileId)
                .filter(f -> f.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new RuntimeException("File not found or access denied"));

        String token = UUID.randomUUID().toString().replace("-", "");
        
        ShareLink shareLink = ShareLink.builder()
                .token(token)
                .fileItem(fileItem)
                .passwordHash(password != null && !password.isEmpty() ? passwordEncoder.encode(password) : null)
                .expiresAt(expiresHours != null ? LocalDateTime.now().plusHours(expiresHours) : null)
                .build();

        shareLinkRepository.save(shareLink);
        return token;
    }

    @Override
    @Transactional(readOnly = true)
    public FileDto accessSharedFile(String token, String password) {
        ShareLink shareLink = getValidShareLink(token, password);

        FileItem item = shareLink.getFileItem();
        
        String previewUrl = null;
        String thumbnailUrl = null;
        if (!item.isFolder() && item.getStoragePath() != null) {
            previewUrl = azureBlobService.generateSasUrl(item.getStoragePath());
            if (item.getMimeType() != null && item.getMimeType().startsWith("image/")) {
                thumbnailUrl = previewUrl;
            }
        }

        return FileDto.builder()
                .id(item.getId().toString())
                .name(item.getName())
                .type(item.isFolder() ? "folder" : "file")
                .size(item.getSize() != null ? item.getSize() : 0L)
                .mimeType(item.getMimeType())
                .isShared(true)
                .isFavorite(item.isFavorite())
                .isStarred(item.isStarred())
                .createdAt(item.getCreatedAt())
                .updatedAt(item.getUpdatedAt())
                .previewUrl(previewUrl)
                .thumbnailUrl(thumbnailUrl)
                .build();
    }

    @Override
    public Resource downloadSharedFile(String token, String password) {
        ShareLink shareLink = getValidShareLink(token, password);
        return fileService.getFileResource(shareLink.getFileItem().getId(), shareLink.getFileItem().getUser().getEmail());
    }

    private ShareLink getValidShareLink(String token, String password) {
        ShareLink shareLink = shareLinkRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired share link"));

        if (shareLink.getExpiresAt() != null && shareLink.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Share link has expired");
        }

        if (shareLink.getPasswordHash() != null) {
            if (password == null || !passwordEncoder.matches(password, shareLink.getPasswordHash())) {
                throw new RuntimeException("Invalid password for shared file");
            }
        }
        return shareLink;
    }
}
