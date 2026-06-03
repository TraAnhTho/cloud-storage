package com.vku.cloudstorage.service;

import com.vku.cloudstorage.dto.response.FileDto;
import com.vku.cloudstorage.dto.response.UploadResultDto;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface FileService {
    List<UploadResultDto> uploadFiles(MultipartFile[] files, Long parentId, String username);
    FileDto createFolder(String name, Long parentId, String username);
    FileDto renameFile(Long fileId, String newName, String username);
    FileDto moveFile(Long fileId, Long newParentId, String username);
    void moveToTrash(Long fileId, String username);
    void restoreFromTrash(Long fileId, String username);
    void deletePermanently(Long fileId, String username);
    List<FileDto> getFilesByParentId(Long parentId, String username);
    List<FileDto> getTrashFiles(String username);
    org.springframework.core.io.Resource getFileResource(Long fileId, String username);
    String getFileMimeType(Long fileId, String username);
    FileDto toggleStarred(Long fileId, String username);
    FileDto toggleFavorite(Long fileId, String username);
    List<FileDto> getStarredFiles(String username);
    List<FileDto> getFavoriteFiles(String username);
    FileDto updateFileContent(Long fileId, String content, String username);
    FileDto saveCompressedFileToDrive(byte[] compressedBytes, String outputFileName, String mimeType, String originalName, String username);
}
