package com.yeshwanth.cloudstorage.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "file_metadata")
public class FileMetadata {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String originalName;

    @Column(nullable = false, unique = true)
    private String s3Key;

    @Column(nullable = false)
    private String contentType;

    @Column(nullable = false)
    private long size;

    @Column(nullable = false)
    private Instant uploadedAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public FileMetadata() {}

    public Long getId() { return id; }
    public String getOriginalName() { return originalName; }
    public String getS3Key() { return s3Key; }
    public String getContentType() { return contentType; }
    public long getSize() { return size; }
    public Instant getUploadedAt() { return uploadedAt; }
    public User getUser() { return user; }

    public void setId(Long id) { this.id = id; }
    public void setOriginalName(String originalName) { this.originalName = originalName; }
    public void setS3Key(String s3Key) { this.s3Key = s3Key; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public void setSize(long size) { this.size = size; }
    public void setUploadedAt(Instant uploadedAt) { this.uploadedAt = uploadedAt; }
    public void setUser(User user) { this.user = user; }
}
