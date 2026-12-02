package com.yeshwanth.cloudstorage.service;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

public interface StorageService {
    void upload(String key, MultipartFile file) throws IOException;
    byte[] download(String key) throws IOException;
    void delete(String key) throws IOException;
}
