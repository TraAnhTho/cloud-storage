package com.vku.cloudstorage.controller;

import com.vku.cloudstorage.dto.response.ApiResponse;
import com.vku.cloudstorage.dto.response.FileDto;
import com.vku.cloudstorage.service.ShareService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ShareController {

    private final ShareService shareService;

    @PostMapping("/files/{id}/share")
    public ResponseEntity<ApiResponse<Map<String, String>>> createShareLink(
            @PathVariable Long id,
            @RequestBody ShareRequest request,
            Authentication authentication) {
        
        String token = shareService.createShareLink(id, request.getPassword(), request.getExpiresInHours(), authentication.getName());
        Map<String, String> response = new HashMap<>();
        response.put("token", token);
        // In a real app, you'd construct the full URL here or let the frontend do it
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/share/access")
    public ResponseEntity<ApiResponse<FileDto>> accessSharedFile(@RequestBody AccessRequest request) {
        try {
            FileDto fileDto = shareService.accessSharedFile(request.getToken(), request.getPassword());
            return ResponseEntity.ok(ApiResponse.success(fileDto));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("password")) {
                return ResponseEntity.status(403).body(ApiResponse.error(e.getMessage()));
            }
            return ResponseEntity.status(400).body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/share/download")
    public ResponseEntity<org.springframework.core.io.Resource> downloadSharedFile(
            @RequestParam String token,
            @RequestParam(required = false) String password) {
        
        org.springframework.core.io.Resource file = shareService.downloadSharedFile(token, password);
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + file.getFilename() + "\"")
                .body(file);
    }

    @Data
    static class ShareRequest {
        private String password;
        private Integer expiresInHours;
    }

    @Data
    static class AccessRequest {
        private String token;
        private String password;
    }
}
