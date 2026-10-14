package com.letsmeet.service;

import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ResourceNotFoundException;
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

    @Value("${app.upload.dir:${UPLOAD_DIR:/var/letsmeet/uploads/photos}}")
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
        String normalizedContentType = contentType != null ? contentType.split(";")[0].trim().toLowerCase(Locale.ROOT) : "";
        if (!ALLOWED_MIME_TYPES.contains(normalizedContentType) && !normalizedContentType.equals("image/jpg")) {
            throw new BadRequestException("MIME type not recognized as a valid image.");
        }

        // Verify magic bytes (file signature)
        try (InputStream is = file.getInputStream()) {
            byte[] header = new byte[12];
            int read = is.read(header);
            if (read < 4 || !isValidImageSignature(header, extension)) {
                throw new BadRequestException("Uploaded file signature does not match expected image format.");
            }
        } catch (IOException e) {
            throw new BadRequestException("Failed to inspect uploaded file signature: " + e.getMessage());
        }

        // Verify image integrity and header data (prevents disguised executables)
        try (InputStream inputStream = file.getInputStream()) {
            BufferedImage image = ImageIO.read(inputStream);
            if (image == null) {
                if ("webp".equals(extension)) {
                    validateWebpDimensions(file);
                } else {
                    throw new BadRequestException("Uploaded file appears corrupted or is not a valid image.");
                }
            } else {
                if (image.getWidth() < 100 || image.getHeight() < 100) {
                    throw new BadRequestException("Image dimensions too small. Minimum resolution is 100x100 pixels.");
                }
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

    private boolean isValidImageSignature(byte[] header, String extension) {
        if (header == null || header.length < 4)
            return false;
        // JPEG: FF D8 FF
        if (extension.equals("jpg") || extension.equals("jpeg")) {
            return (header[0] & 0xFF) == 0xFF && (header[1] & 0xFF) == 0xD8 && (header[2] & 0xFF) == 0xFF;
        }
        // PNG: 89 50 4E 47
        if (extension.equals("png")) {
            return (header[0] & 0xFF) == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47;
        }
        // WEBP: RIFF .... WEBP
        if (extension.equals("webp")) {
            return header[0] == 'R' && header[1] == 'I' && header[2] == 'F' && header[3] == 'F'
                    && header.length >= 12 && header[8] == 'W' && header[9] == 'E' && header[10] == 'B'
                    && header[11] == 'P';
        }
        return false;
    }

    private void validateWebpDimensions(MultipartFile file) throws IOException {
        try (InputStream is = file.getInputStream()) {
            byte[] header = new byte[32];
            int totalRead = 0;
            while (totalRead < 32) {
                int read = is.read(header, totalRead, 32 - totalRead);
                if (read == -1)
                    break;
                totalRead += read;
            }
            if (totalRead < 30) {
                throw new BadRequestException("Invalid WebP image file: Header too short.");
            }
            if (header[0] != 'R' || header[1] != 'I' || header[2] != 'F' || header[3] != 'F' ||
                    header[8] != 'W' || header[9] != 'E' || header[10] != 'B' || header[11] != 'P') {
                throw new BadRequestException("Invalid WebP signature.");
            }
            String chunkType = new String(header, 12, 4, java.nio.charset.StandardCharsets.US_ASCII);
            int width = 0;
            int height = 0;
            if ("VP8X".equals(chunkType)) {
                width = 1 + ((header[24] & 0xFF) | ((header[25] & 0xFF) << 8) | ((header[26] & 0xFF) << 16));
                height = 1 + ((header[27] & 0xFF) | ((header[28] & 0xFF) << 8) | ((header[29] & 0xFF) << 16));
            } else if ("VP8L".equals(chunkType)) {
                if ((header[20] & 0xFF) != 0x2F) {
                    throw new BadRequestException("Invalid VP8L lossless signature byte.");
                }
                int b0 = header[21] & 0xFF;
                int b1 = header[22] & 0xFF;
                int b2 = header[23] & 0xFF;
                int b3 = header[24] & 0xFF;
                width = 1 + (((b1 & 0x3F) << 8) | b0);
                height = 1 + (((b3 & 0x0F) << 10) | (b2 << 2) | ((b1 & 0xC0) >> 6));
            } else if ("VP8 ".equals(chunkType)) {
                if ((header[23] & 0xFF) != 0x9D || (header[24] & 0xFF) != 0x01 || (header[25] & 0xFF) != 0x2A) {
                    throw new BadRequestException("Invalid VP8 lossy frame sync code.");
                }
                width = (header[26] & 0xFF) | ((header[27] & 0x3F) << 8);
                height = (header[28] & 0xFF) | ((header[29] & 0x3F) << 8);
            } else {
                throw new BadRequestException("Uploaded WebP chunk type is unsupported or corrupted: " + chunkType);
            }

            if (width <= 0 || height <= 0) {
                throw new BadRequestException("Invalid or undecodable WebP image dimensions.");
            }
            if (width < 100 || height < 100) {
                throw new BadRequestException("Image dimensions too small. Minimum resolution is 100x100 pixels.");
            }
        }
    }
}
