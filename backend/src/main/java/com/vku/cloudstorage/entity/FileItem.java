package com.vku.cloudstorage.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "file_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FileItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String originalName;

    // Relative path where the actual file is stored
    private String storagePath;

    private String mimeType;

    private Long size;

    // Used for deduplication
    private String fileHash;

    @Column(nullable = false)
    private boolean isFolder;

    // Self-referencing relationship for folders
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private FileItem parent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private boolean isDeleted = false;

    private LocalDateTime deletedAt;

    @Column(nullable = false)
    private boolean isStarred = false;

    @Column(nullable = false)
    private boolean isFavorite = false;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
