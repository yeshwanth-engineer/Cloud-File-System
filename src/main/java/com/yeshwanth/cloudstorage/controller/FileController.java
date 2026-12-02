package com.yeshwanth.cloudstorage.controller;

import com.yeshwanth.cloudstorage.entity.FileMetadata;
import com.yeshwanth.cloudstorage.service.FileService;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.io.IOException;

@RestController
@RequestMapping("/api/files")
public class FileController {
    private final FileService fileService;

    public FileController(FileService fileService) {
        this.fileService = fileService;
    }

    @PostMapping("/upload")
    public ResponseEntity<FileMetadata> upload(
            Authentication authentication,
            @RequestParam("file") MultipartFile file) throws Exception {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fileService.upload(authentication.getName(), file));
    }

    @GetMapping
    public List<FileMetadataResponse> list(Authentication authentication) {
        return fileService.list(authentication.getName())
                .stream().map(FileMetadataResponse::from).toList();
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<ByteArrayResource> download(
            Authentication authentication, @PathVariable Long id) throws IOException {
        FileMetadata file = fileService.getOwnedFile(authentication.getName(), id);
        byte[] data = fileService.download(authentication.getName(), id);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.getContentType()))
                .contentLength(data.length)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + file.getOriginalName().replace("\"", "") + "\"")
                .body(new ByteArrayResource(data));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication authentication, @PathVariable Long id) throws IOException {
        fileService.delete(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }

    public record FileMetadataResponse(
            Long id, String originalName, String contentType,
            long size, java.time.Instant uploadedAt) {
        static FileMetadataResponse from(FileMetadata file) {
            return new FileMetadataResponse(file.getId(), file.getOriginalName(),
                    file.getContentType(), file.getSize(), file.getUploadedAt());
        }
    }
}
