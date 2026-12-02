package com.yeshwanth.cloudstorage.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Service
@ConditionalOnProperty(name = "app.storage.type", havingValue = "local", matchIfMissing = true)
public class LocalStorageService implements StorageService {
    private final Path root;

    public LocalStorageService(@Value("${app.storage.local-path:/tmp/cloud-file-storage}") String storagePath) throws IOException {
        this.root = Path.of(storagePath).toAbsolutePath().normalize();
        Files.createDirectories(this.root);
    }

    @Override
    public void upload(String key, MultipartFile file) throws IOException {
        Path destination = resolve(key);
        Files.createDirectories(destination.getParent());
        file.transferTo(destination);
    }

    @Override
    public byte[] download(String key) throws IOException {
        return Files.readAllBytes(resolve(key));
    }

    @Override
    public void delete(String key) throws IOException {
        Files.deleteIfExists(resolve(key));
    }

    private Path resolve(String key) {
        Path destination = root.resolve(key).normalize();
        if (!destination.startsWith(root)) {
            throw new IllegalArgumentException("Invalid storage key");
        }
        return destination;
    }
}
