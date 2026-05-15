package com.vku.cloudstorage.controller;

import com.vku.cloudstorage.dto.response.ApiResponse;
import com.vku.cloudstorage.dto.response.FileDto;
import com.vku.cloudstorage.dto.response.MessageResponse;
import com.vku.cloudstorage.dto.response.UploadResultDto;
import com.vku.cloudstorage.service.FileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;

    @PostMapping("/files/upload")
    public ResponseEntity<ApiResponse<List<UploadResultDto>>> uploadFiles(
            @RequestParam("files") MultipartFile[] files,
            @RequestParam(value = "parentId", required = false) Long parentId,
            Authentication authentication) {
        
        List<UploadResultDto> uploadedFiles = fileService.uploadFiles(files, parentId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success(uploadedFiles));
    }

    @PostMapping("/folders")
    public ResponseEntity<ApiResponse<FileDto>> createFolder(
            @RequestBody FolderRequest request,
            Authentication authentication) {
        
        return ResponseEntity.ok(ApiResponse.success(fileService.createFolder(request.getName(), request.getParentId(), authentication.getName())));
    }

    @GetMapping("/files")
    public ResponseEntity<ApiResponse<List<FileDto>>> getFiles(
            @RequestParam(value = "parentId", required = false) Long parentId,
            Authentication authentication) {
        
        return ResponseEntity.ok(ApiResponse.success(fileService.getFilesByParentId(parentId, authentication.getName())));
    }

    @PatchMapping("/files/{id}")
    public ResponseEntity<ApiResponse<FileDto>> renameFile(
            @PathVariable Long id,
            @RequestBody RenameRequest request,
            Authentication authentication) {
        
        return ResponseEntity.ok(ApiResponse.success(fileService.renameFile(id, request.getName(), authentication.getName())));
    }

    @PatchMapping("/files/{id}/move")
    public ResponseEntity<ApiResponse<FileDto>> moveFile(
            @PathVariable Long id,
            @RequestBody MoveRequest request,
            Authentication authentication) {
        
        return ResponseEntity.ok(ApiResponse.success(fileService.moveFile(id, request.getParentId(), authentication.getName())));
    }

    @DeleteMapping("/files/{id}")
    public ResponseEntity<ApiResponse<MessageResponse>> moveToTrash(
            @PathVariable Long id,
            Authentication authentication) {
        
        fileService.moveToTrash(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.successWithMessage("Đã chuyển vào thùng rác"));
    }

    @GetMapping("/trash")
    public ResponseEntity<ApiResponse<List<FileDto>>> getTrashFiles(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(fileService.getTrashFiles(authentication.getName())));
    }

    @PostMapping("/trash/{id}/restore")
    public ResponseEntity<ApiResponse<MessageResponse>> restoreFromTrash(
            @PathVariable Long id,
            Authentication authentication) {
        
        fileService.restoreFromTrash(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.successWithMessage("Khôi phục thành công"));
    }

    @DeleteMapping("/trash/{id}")
    public ResponseEntity<ApiResponse<MessageResponse>> deletePermanently(
            @PathVariable Long id,
            Authentication authentication) {
        
        fileService.deletePermanently(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.successWithMessage("Đã xóa vĩnh viễn"));
    }
    
    // Simple DTOs for requests
    static class FolderRequest {
        private String name;
        private Long parentId;
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Long getParentId() { return parentId; }
        public void setParentId(Long parentId) { this.parentId = parentId; }
    }
    
    static class RenameRequest {
        private String name;
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }
    
    static class MoveRequest {
        private Long parentId;
        public Long getParentId() { return parentId; }
        public void setParentId(Long parentId) { this.parentId = parentId; }
    }

    @PutMapping("/files/{id}/content")
    public ResponseEntity<ApiResponse<FileDto>> updateFileContent(
            @PathVariable Long id,
            @RequestBody FileContentRequest request,
            Authentication authentication) {
        
        return ResponseEntity.ok(ApiResponse.success(fileService.updateFileContent(id, request.getContent(), authentication.getName())));
    }

    static class FileContentRequest {
        private String content;
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
    }

    @GetMapping("/files/{id}/content")
    public ResponseEntity<org.springframework.core.io.Resource> getFileContent(
            @PathVariable Long id,
            Authentication authentication) {
        
        String mimeType = fileService.getFileMimeType(id, authentication.getName());
        org.springframework.core.io.Resource file = fileService.getFileResource(id, authentication.getName());
        
        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.set(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + file.getFilename() + "\"");
        
        // Set Content-Type for proper browser rendering (audio/video streaming)
        if (mimeType != null && !mimeType.isEmpty()) {
            headers.setContentType(org.springframework.http.MediaType.parseMediaType(mimeType));
        }
        return ResponseEntity.ok()
                .headers(headers)
                .body(file);
    }

    @PostMapping("/files/{id}/star")
    public ResponseEntity<ApiResponse<FileDto>> toggleStarred(
            @PathVariable Long id,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(fileService.toggleStarred(id, authentication.getName())));
    }

    @PostMapping("/files/{id}/favorite")
    public ResponseEntity<ApiResponse<FileDto>> toggleFavorite(
            @PathVariable Long id,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(fileService.toggleFavorite(id, authentication.getName())));
    }

    @GetMapping("/files/starred")
    public ResponseEntity<ApiResponse<List<FileDto>>> getStarredFiles(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(fileService.getStarredFiles(authentication.getName())));
    }

    @GetMapping("/files/favorites")
    public ResponseEntity<ApiResponse<List<FileDto>>> getFavoriteFiles(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(fileService.getFavoriteFiles(authentication.getName())));
    }
}
