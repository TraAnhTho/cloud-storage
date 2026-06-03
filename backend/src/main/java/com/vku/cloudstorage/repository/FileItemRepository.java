package com.vku.cloudstorage.repository;

import com.vku.cloudstorage.entity.FileItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FileItemRepository extends JpaRepository<FileItem, Long> {
    List<FileItem> findByUserIdAndParentIdAndIsDeletedFalse(Long userId, Long parentId);
    List<FileItem> findByUserIdAndParentIsNullAndIsDeletedFalse(Long userId);
    List<FileItem> findByUserIdAndIsDeletedTrue(Long userId);
    Optional<FileItem> findFirstByFileHash(String fileHash);
    List<FileItem> findByUserIdAndIsStarredTrueAndIsDeletedFalse(Long userId);
    List<FileItem> findByUserIdAndIsFavoriteTrueAndIsDeletedFalse(Long userId);
    boolean existsByUserIdAndNameAndParentIdAndIsDeletedFalse(Long userId, String name, Long parentId);
    boolean existsByUserIdAndNameAndParentIsNullAndIsDeletedFalse(Long userId, String name);
}
