package com.yeshwanth.cloudstorage.repository;

import com.yeshwanth.cloudstorage.entity.FileMetadata;
import com.yeshwanth.cloudstorage.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FileMetadataRepository extends JpaRepository<FileMetadata, Long> {
    List<FileMetadata> findAllByUserOrderByUploadedAtDesc(User user);
    Optional<FileMetadata> findByIdAndUser(Long id, User user);
}
