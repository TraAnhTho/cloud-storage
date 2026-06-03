package com.vku.cloudstorage.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import com.vku.cloudstorage.service.FileCompressionService;
import com.fasterxml.jackson.databind.ObjectMapper;

@Slf4j
@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
public class AIController {

    private final FileCompressionService fileCompressionService;
    private final ObjectMapper objectMapper;

    @Value("${ai.service.url}")
    private String aiServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @PostMapping("/remove-watermark")
    public ResponseEntity<byte[]> removeWatermark(@RequestParam("file") MultipartFile file) {
        try {
            log.info("Received watermark removal request for file: {}", file.getOriginalFilename());

            // Prepare multipart request to AI service
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            // ngrok free tier requires this header
            headers.set("ngrok-skip-browser-warning", "true");

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename();
                }
            });

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            // Forward to AI service
            ResponseEntity<byte[]> response = restTemplate.exchange(
                    aiServiceUrl,
                    HttpMethod.POST,
                    requestEntity,
                    byte[].class
            );

            // Return the processed file
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            responseHeaders.setContentDisposition(
                    ContentDisposition.attachment()
                            .filename(file.getOriginalFilename())
                            .build()
            );

            log.info("Watermark removal completed successfully for file: {}", file.getOriginalFilename());
            return new ResponseEntity<>(response.getBody(), responseHeaders, HttpStatus.OK);

        } catch (Exception e) {
            log.error("Error removing watermark: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/process-and-compress")
    public ResponseEntity<byte[]> processAndCompress(
            @RequestParam("file") MultipartFile file) {
        try {
            log.info("Received process and compress request for file: {}", file.getOriginalFilename());

            // 1. Process AI (Remove Watermark)
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            headers.set("ngrok-skip-browser-warning", "true");

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename();
                }
            });

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            ResponseEntity<byte[]> aiResponse = restTemplate.exchange(
                    aiServiceUrl,
                    HttpMethod.POST,
                    requestEntity,
                    byte[].class
            );

            byte[] processedBytes = aiResponse.getBody();
            if (processedBytes == null) {
                throw new RuntimeException("AI processing failed, no body returned.");
            }

            // 2. Compress the processed bytes
            com.vku.cloudstorage.service.FileCompressionService.CompressionResult result = 
                fileCompressionService.smartCompress(processedBytes, file.getOriginalFilename(), file.getContentType(), processedBytes.length);
            
            com.vku.cloudstorage.dto.response.CompressionResultDTO metadata = result.getMetadata();
            String metadataJson = objectMapper.writeValueAsString(metadata);

            // 3. Build response with metadata headers (same as /compress)
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            responseHeaders.setContentLength(result.getCompressedBytes().length);
            
            String encodedFileName = java.net.URLEncoder.encode(result.getOutputFileName(), java.nio.charset.StandardCharsets.UTF_8).replace("+", "%20");
            responseHeaders.setContentDisposition(
                    ContentDisposition.attachment()
                            .filename(result.getOutputFileName(), java.nio.charset.StandardCharsets.UTF_8)
                            .build()
            );

            responseHeaders.set("X-Original-Size", String.valueOf(metadata.getOriginalSize()));
            responseHeaders.set("X-Compressed-Size", String.valueOf(metadata.getCompressedSize()));
            responseHeaders.set("X-Compression-Ratio", String.valueOf(metadata.getCompressionRatio()));
            responseHeaders.set("X-File-Type", metadata.getFileType());
            responseHeaders.set("X-AI-Strategy", java.net.URLEncoder.encode(metadata.getAiStrategy(), java.nio.charset.StandardCharsets.UTF_8));
            responseHeaders.set("X-Already-Compressed", String.valueOf(metadata.isAlreadyCompressed()));
            responseHeaders.set("X-Compression-Metadata", java.net.URLEncoder.encode(metadataJson, java.nio.charset.StandardCharsets.UTF_8));

            responseHeaders.setAccessControlExposeHeaders(java.util.List.of(
                    "X-Original-Size", "X-Compressed-Size", "X-Compression-Ratio",
                    "X-File-Type", "X-AI-Strategy", "X-Already-Compressed",
                    "X-Compression-Metadata", "Content-Disposition"
            ));

            log.info("Process and compress completed successfully for file: {}", file.getOriginalFilename());
            return new ResponseEntity<>(result.getCompressedBytes(), responseHeaders, HttpStatus.OK);

        } catch (Exception e) {
            log.error("Error in process and compress: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
