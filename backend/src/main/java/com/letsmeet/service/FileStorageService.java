package com.letsmeet.service;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {
    String storePhoto(MultipartFile file);
    Resource loadPhotoAsResource(String fileName);
    void deletePhoto(String fileName);
    boolean photoExists(String fileName);
}
