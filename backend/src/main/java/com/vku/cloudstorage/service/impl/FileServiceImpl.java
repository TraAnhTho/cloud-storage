package com.vku.cloudstorage.service.impl;

import com.vku.cloudstorage.dto.response.FileDto;
import com.vku.cloudstorage.dto.response.UploadResultDto;
import com.vku.cloudstorage.entity.FileItem;
import com.vku.cloudstorage.entity.User;
import com.vku.cloudstorage.repository.FileItemRepository;
import com.vku.cloudstorage.repository.UserRepository;
import com.vku.cloudstorage.service.FileService;
import com.vku.cloudstorage.service.AzureBlobService;
import com.vku.cloudstorage.service.FileCompressionService;
import com.vku.cloudstorage.dto.response.CompressionResultDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.coobird.thumbnailator.Thumbnails;
import org.apache.commons.codec.digest.DigestUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class FileServiceImpl implements FileService {

    private final FileItemRepository fileRepository;
    private final UserRepository userRepository;
    private final AzureBlobService azureBlobService;
    private final FileCompressionService fileCompressionService;

    @Override
    @Transactional
    public List<UploadResultDto> uploadFiles(MultipartFile[] files, Long parentId, String email) {
        User user = getUser(email);
        FileItem parent = getParentFolder(parentId, user.getId());
        List<UploadResultDto> result = new ArrayList<>();

        for (MultipartFile file : files) {
            try {
                // Hashing for deduplication
                String hash;
                try (InputStream is = file.getInputStream()) {
                    hash = DigestUtils.sha256Hex(is);
                }

                // Check if file content already exists in DB
                Optional<FileItem> existingFile = fileRepository.findFirstByFileHash(hash);
                String storagePath;
                long size = file.getSize();

                if (existingFile.isPresent()) {
                    storagePath = existingFile.get().getStoragePath();
                } else {
                    storagePath = savePhysicalFile(file, hash);
                }

                String fileName = handleDuplicateName(file.getOriginalFilename(), parentId, user.getId());
                
                FileItem fileItem = FileItem.builder()
                        .name(fileName)
                        .originalName(file.getOriginalFilename())
                        .storagePath(storagePath)
                        .mimeType(file.getContentType())
                        .size(size)
                        .fileHash(hash)
                        .isFolder(false)
                        .parent(parent)
                        .user(user)
                        .build();

                fileItem = fileRepository.save(fileItem);
                
                result.add(UploadResultDto.builder()
                        .success(true)
                        .file(mapToDto(fileItem))
                        .build());

            } catch (Exception e) {
                log.error("Upload thất bại cho file: {}", file.getOriginalFilename(), e);
                result.add(UploadResultDto.builder()
                        .success(false)
                        .message("Lỗi: " + e.getMessage())
                        .build());
            }
        }
        return result;
    }

    private String savePhysicalFile(MultipartFile file, String hash) throws IOException {
        String extension = "";
        int i = file.getOriginalFilename().lastIndexOf('.');
        if (i > 0) {
            extension = file.getOriginalFilename().substring(i);
        }

        String newFileName = hash + extension;

        if (file.getContentType() != null && file.getContentType().startsWith("image/")) {
            try {
                try (InputStream is = file.getInputStream()) {
                    ByteArrayOutputStream os = new ByteArrayOutputStream();
                    Thumbnails.of(is)
                            .scale(1.0)
                            .outputQuality(0.7)
                            .toOutputStream(os);
                    byte[] compressedBytes = os.toByteArray();
                    try (InputStream uploadStream = new ByteArrayInputStream(compressedBytes)) {
                        azureBlobService.uploadFile(newFileName, uploadStream, compressedBytes.length);
                    }
                }
            } catch (Exception e) {
                System.err.println("Image processing failed for " + file.getOriginalFilename() + ", falling back to direct upload: " + e.getMessage());
                try (InputStream is = file.getInputStream()) {
                    azureBlobService.uploadFile(newFileName, is, file.getSize());
                }
            }
        } else {
            try (InputStream is = file.getInputStream()) {
                azureBlobService.uploadFile(newFileName, is, file.getSize());
            }
        }

        return newFileName;
    }

    private String savePhysicalFile(byte[] bytes, String outputFileName, String hash) throws IOException {
        String extension = "";
        int i = outputFileName.lastIndexOf('.');
        if (i > 0) {
            extension = outputFileName.substring(i);
        }

        String newFileName = hash + extension;

        try (InputStream is = new ByteArrayInputStream(bytes)) {
            azureBlobService.uploadFile(newFileName, is, bytes.length);
        }

        return newFileName;
    }

    @Override
    @Transactional
    public FileDto saveCompressedFileToDrive(byte[] compressedBytes, String outputFileName, String mimeType, String originalName, String email) {
        User user = getUser(email);
        
        // Tính hash của file đã nén
        String hash = DigestUtils.sha256Hex(compressedBytes);

        // Kiểm tra xem file hash đã tồn tại chưa
        Optional<FileItem> existingFile = fileRepository.findFirstByFileHash(hash);
        String storagePath;

        if (existingFile.isPresent()) {
            storagePath = existingFile.get().getStoragePath();
        } else {
            try {
                storagePath = savePhysicalFile(compressedBytes, outputFileName, hash);
            } catch (IOException e) {
                throw new RuntimeException("Lỗi khi lưu file nén lên Storage: " + e.getMessage());
            }
        }

        // Xử lý trùng tên ở thư mục gốc (parentId = null)
        String finalName = handleDuplicateName(outputFileName, null, user.getId());

        FileItem fileItem = FileItem.builder()
                .name(finalName)
                .originalName(originalName)
                .storagePath(storagePath)
                .mimeType(mimeType)
                .size((long) compressedBytes.length)
                .fileHash(hash)
                .isFolder(false)
                .parent(null) // Thư mục gốc
                .user(user)
                .build();

        return mapToDto(fileRepository.save(fileItem));
    }

    @Override
    public FileDto createFolder(String name, Long parentId, String email) {
        User user = getUser(email);
        FileItem parent = getParentFolder(parentId, user.getId());

        String folderName = handleDuplicateName(name, parentId, user.getId());

        FileItem folder = FileItem.builder()
                .name(folderName)
                .isFolder(true)
                .parent(parent)
                .user(user)
                .build();

        return mapToDto(fileRepository.save(folder));
    }

    @Override
    public FileDto renameFile(Long fileId, String newName, String email) {
        User user = getUser(email);
        FileItem file = getFile(fileId, user.getId());
        
        Long parentId = file.getParent() != null ? file.getParent().getId() : null;
        file.setName(handleDuplicateName(newName, parentId, user.getId()));
        
        return mapToDto(fileRepository.save(file));
    }

    @Override
    public FileDto moveFile(Long fileId, Long newParentId, String email) {
        User user = getUser(email);
        FileItem file = getFile(fileId, user.getId());
        FileItem newParent = getParentFolder(newParentId, user.getId());
        
        file.setParent(newParent);
        file.setName(handleDuplicateName(file.getName(), newParentId, user.getId()));
        
        return mapToDto(fileRepository.save(file));
    }

    @Override
    public void moveToTrash(Long fileId, String email) {
        User user = getUser(email);
        FileItem file = getFile(fileId, user.getId());
        file.setDeleted(true);
        file.setDeletedAt(LocalDateTime.now());
        fileRepository.save(file);
    }

    @Override
    public void restoreFromTrash(Long fileId, String email) {
        User user = getUser(email);
        FileItem file = fileRepository.findById(fileId)
                .filter(f -> f.getUser().getId().equals(user.getId()) && f.isDeleted())
                .orElseThrow(() -> new RuntimeException("File not found in trash"));
        
        file.setDeleted(false);
        file.setDeletedAt(null);
        fileRepository.save(file);
    }

    @Override
    public void deletePermanently(Long fileId, String email) {
        User user = getUser(email);
        FileItem file = fileRepository.findById(fileId)
                .filter(f -> f.getUser().getId().equals(user.getId()) && f.isDeleted())
                .orElseThrow(() -> new RuntimeException("File not found in trash"));
        
        if (!file.isFolder() && file.getFileHash() != null) {
            long count = fileRepository.findAll().stream()
                .filter(f -> file.getFileHash().equals(f.getFileHash()))
                .count();
            if (count <= 1) { 
                try {
                    azureBlobService.deleteFile(file.getStoragePath());
                } catch (Exception e) {
                    System.err.println("Could not delete file from Azure: " + e.getMessage());
                }
            }
        }
        fileRepository.delete(file);
    }

    @Override
    public List<FileDto> getFilesByParentId(Long parentId, String email) {
        User user = getUser(email);
        List<FileItem> items;
        if (parentId == null) {
            items = fileRepository.findByUserIdAndParentIsNullAndIsDeletedFalse(user.getId());
        } else {
            items = fileRepository.findByUserIdAndParentIdAndIsDeletedFalse(user.getId(), parentId);
        }
        return items.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    public List<FileDto> getTrashFiles(String email) {
        User user = getUser(email);
        return fileRepository.findByUserIdAndIsDeletedTrue(user.getId()).stream()
                .map(this::mapToDto).collect(Collectors.toList());
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private FileItem getFile(Long id, Long userId) {
        return fileRepository.findById(id)
                .filter(f -> f.getUser().getId().equals(userId) && !f.isDeleted())
                .orElseThrow(() -> new RuntimeException("File not found or access denied"));
    }

    private FileItem getParentFolder(Long parentId, Long userId) {
        if (parentId == null) return null;
        FileItem parent = getFile(parentId, userId);
        if (!parent.isFolder()) throw new RuntimeException("Parent is not a folder");
        return parent;
    }

    private String handleDuplicateName(String name, Long parentId, Long userId) {
        String newName = name;
        int count = 1;
        while (true) {
            boolean exists;
            if (parentId == null) {
                exists = fileRepository.existsByUserIdAndNameAndParentIsNullAndIsDeletedFalse(userId, newName);
            } else {
                exists = fileRepository.existsByUserIdAndNameAndParentIdAndIsDeletedFalse(userId, newName, parentId);
            }
            
            if (!exists) break;
            
            int dotIndex = name.lastIndexOf('.');
            if (dotIndex > 0) {
                newName = name.substring(0, dotIndex) + " (" + count + ")" + name.substring(dotIndex);
            } else {
                newName = name + " (" + count + ")";
            }
            count++;
        }
        return newName;
    }

    private FileDto mapToDto(FileItem item) {
        String parentIdStr = item.getParent() != null ? item.getParent().getId().toString() : null;
        
        String previewUrl = null;
        String thumbnailUrl = null;
        if (!item.isFolder() && item.getStoragePath() != null) {
            previewUrl = azureBlobService.generateSasUrl(item.getStoragePath());
            // Only set thumbnail if it's an image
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
                .parentId(parentIdStr)
                .path("/" + item.getName()) 
                .isShared(false) 
                .isFavorite(item.isFavorite()) 
                .isStarred(item.isStarred())
                .createdAt(item.getCreatedAt())
                .updatedAt(item.getUpdatedAt())
                .thumbnailUrl(thumbnailUrl) 
                .previewUrl(previewUrl) 
                .build();
    }

    @Override
    public org.springframework.core.io.Resource getFileResource(Long fileId, String email) {
        User user = getUser(email);
        FileItem file = getFile(fileId, user.getId());
        
        if (file.isFolder() || file.getStoragePath() == null) {
            throw new RuntimeException("Cannot read content of a folder or empty file");
        }

        try {
            String sasUrl = azureBlobService.generateSasUrl(file.getStoragePath());
            if (sasUrl != null) {
                return new org.springframework.core.io.UrlResource(sasUrl);
            } else {
                throw new RuntimeException("Could not read file from Azure: " + file.getName());
            }
        } catch (java.net.MalformedURLException e) {
            throw new RuntimeException("Could not generate url for file: " + file.getName(), e);
        }
    }

    @Override
    public String getFileMimeType(Long fileId, String email) {
        User user = getUser(email);
        FileItem file = getFile(fileId, user.getId());
        return file.getMimeType();
    }

    @Override
    @Transactional
    public FileDto toggleStarred(Long fileId, String email) {
        User user = getUser(email);
        FileItem file = getFile(fileId, user.getId());
        file.setStarred(!file.isStarred());
        return mapToDto(fileRepository.save(file));
    }

    @Override
    @Transactional
    public FileDto toggleFavorite(Long fileId, String email) {
        User user = getUser(email);
        FileItem file = getFile(fileId, user.getId());
        file.setFavorite(!file.isFavorite());
        return mapToDto(fileRepository.save(file));
    }

    @Override
    public List<FileDto> getStarredFiles(String email) {
        User user = getUser(email);
        return fileRepository.findByUserIdAndIsStarredTrueAndIsDeletedFalse(user.getId()).stream()
                .map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    public List<FileDto> getFavoriteFiles(String email) {
        User user = getUser(email);
        return fileRepository.findByUserIdAndIsFavoriteTrueAndIsDeletedFalse(user.getId()).stream()
                .map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public FileDto updateFileContent(Long fileId, String content, String email) {
        User user = getUser(email);
        FileItem fileItem = getFile(fileId, user.getId());

        if (fileItem.isFolder()) {
            throw new RuntimeException("Không thể chỉnh sửa nội dung thư mục");
        }

        byte[] contentBytes = content.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        String hash = DigestUtils.sha256Hex(contentBytes);
        
        String extension = "";
        int dotIndex = fileItem.getName().lastIndexOf('.');
        if (dotIndex > 0) {
            extension = fileItem.getName().substring(dotIndex);
        }
        String newStoragePath = hash + extension;

        try (InputStream is = new ByteArrayInputStream(contentBytes)) {
            azureBlobService.uploadFile(newStoragePath, is, contentBytes.length);
        } catch (IOException e) {
            throw new RuntimeException("Lỗi khi tải nội dung mới lên bộ nhớ: " + e.getMessage());
        }

        fileItem.setFileHash(hash);
        fileItem.setStoragePath(newStoragePath);
        fileItem.setSize((long) contentBytes.length);
        fileItem.setUpdatedAt(LocalDateTime.now());

        return mapToDto(fileRepository.save(fileItem));
    }
}
