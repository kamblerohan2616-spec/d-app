package com.amoria.service;

import com.amoria.exception.BadRequestException;
import com.amoria.exception.ResourceNotFoundException;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class LocalFileStorageService implements FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(LocalFileStorageService.class);
    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final List<String> ALLOWED_EXTENSIONS = Arrays.asList("jpg", "jpeg", "png", "webp");
    private static final List<String> ALLOWED_MIME_TYPES = Arrays.asList("image/jpeg", "image/png", "image/webp");

    @Value("${app.upload.dir:uploads/photos}")
    private String uploadDir;

    private Path storageLocation;

    @PostConstruct
    public void init() {
        this.storageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.storageLocation);
            log.info("Initialized secure local photo storage at: {}", this.storageLocation);
        } catch (IOException e) {
            throw new RuntimeException("Could not create the upload storage directory.", e);
        }
    }

    @Override
    public String storePhoto(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded image cannot be empty.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BadRequestException("Image file size exceeds maximum permitted limit of 10MB.");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || !originalFilename.contains(".")) {
            throw new BadRequestException("Uploaded file must have a valid image file extension.");
        }

        String extension = originalFilename.substring(originalFilename.lastIndexOf(".") + 1).toLowerCase(Locale.ROOT);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("Unsupported image format. Allowed formats: JPG, JPEG, PNG, WEBP.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_MIME_TYPES.contains(contentType.toLowerCase(Locale.ROOT))) {
            throw new BadRequestException("MIME type not recognized as a valid image.");
        }

        // Verify image integrity and header data (prevents disguised executables)
        try (InputStream inputStream = file.getInputStream()) {
            BufferedImage image = ImageIO.read(inputStream);
            if (image == null) {
                throw new BadRequestException("Uploaded file appears corrupted or is not a valid image.");
            }
            if (image.getWidth() < 100 || image.getHeight() < 100) {
                throw new BadRequestException("Image dimensions too small. Minimum resolution is 100x100 pixels.");
            }
        } catch (IOException e) {
            throw new BadRequestException("Failed to inspect uploaded image stream: " + e.getMessage());
        }

        // Generate unpredictable UUID filename
        String safeFileName = UUID.randomUUID() + "." + extension;
        Path targetLocation = this.storageLocation.resolve(safeFileName).normalize();

        // Path traversal defense
        if (!targetLocation.startsWith(this.storageLocation)) {
            throw new BadRequestException("Invalid file destination path.");
        }

        try (InputStream inputStream = file.getInputStream()) {
            Files.copy(inputStream, targetLocation, StandardCopyOption.REPLACE_EXISTING);
            return safeFileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store image on disk.", e);
        }
    }

    @Override
    public Resource loadPhotoAsResource(String fileName) {
        try {
            Path filePath = this.storageLocation.resolve(fileName).normalize();
            if (!filePath.startsWith(this.storageLocation)) {
                throw new BadRequestException("Invalid path request.");
            }
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new ResourceNotFoundException("Photo not found: " + fileName);
            }
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("Photo not found: " + fileName);
        }
    }

    @Override
    public void deletePhoto(String fileName) {
        try {
            Path filePath = this.storageLocation.resolve(fileName).normalize();
            if (filePath.startsWith(this.storageLocation)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException e) {
            log.warn("Failed to delete physical photo file {}: {}", fileName, e.getMessage());
        }
    }

    @Override
    public boolean photoExists(String fileName) {
        Path filePath = this.storageLocation.resolve(fileName).normalize();
        return Files.exists(filePath);
    }
}
