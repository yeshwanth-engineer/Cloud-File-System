package com.yeshwanth.cloudstorage.service;

import com.yeshwanth.cloudstorage.entity.*;
import com.yeshwanth.cloudstorage.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class FileService {
    private final FileMetadataRepository fileRepository;
    private final UserRepository userRepository;
    private final S3StorageService storageService;

    public FileService(FileMetadataRepository fileRepository, UserRepository userRepository,
                       S3StorageService storageService) {
        this.fileRepository = fileRepository;
        this.userRepository = userRepository;
        this.storageService = storageService;
    }

    public FileMetadata upload(String username, MultipartFile file) throws IOException {
        User user = getUser(username);
        String safeName = Objects.requireNonNullElse(file.getOriginalFilename(), "file");
        String key = user.getId() + "/" + UUID.randomUUID() + "-" + safeName.replaceAll("[^a-zA-Z0-9._-]", "_");

        storageService.upload(key, file);

        FileMetadata metadata = new FileMetadata();
        metadata.setOriginalName(safeName);
        metadata.setS3Key(key);
        metadata.setContentType(Objects.requireNonNullElse(file.getContentType(), "application/octet-stream"));
        metadata.setSize(file.getSize());
        metadata.setUploadedAt(Instant.now());
        metadata.setUser(user);

        try {
            return fileRepository.save(metadata);
        } catch (RuntimeException e) {
            storageService.delete(key);
            throw e;
        }
    }

    public List<FileMetadata> list(String username) {
        return fileRepository.findAllByUserOrderByUploadedAtDesc(getUser(username));
    }

    public FileMetadata getOwnedFile(String username, Long id) {
        return fileRepository.findByIdAndUser(id, getUser(username))
                .orElseThrow(() -> new NoSuchElementException("File not found"));
    }

    public byte[] download(String username, Long id) {
        return storageService.download(getOwnedFile(username, id).getS3Key());
    }

    public void delete(String username, Long id) {
        FileMetadata file = getOwnedFile(username, id);
        storageService.delete(file.getS3Key());
        fileRepository.delete(file);
    }

    private User getUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new NoSuchElementException("User not found"));
    }
}
