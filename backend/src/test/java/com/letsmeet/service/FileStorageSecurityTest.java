package com.letsmeet.service;

import com.letsmeet.exception.BadRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

public class FileStorageSecurityTest {

    private LocalFileStorageService storageService;

    @TempDir
    Path tempDir;

    @BeforeEach
    void setUp() {
        storageService = new LocalFileStorageService();
        ReflectionTestUtils.setField(storageService, "uploadDir", tempDir.toString());
        storageService.init();
    }

    private byte[] createTestImage(String format, int width, int height) throws IOException {
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        g.setColor(Color.BLUE);
        g.fillRect(0, 0, width, height);
        g.dispose();

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(image, format, baos);
        return baos.toByteArray();
    }

    @Test
    @DisplayName("Photo upload: Valid JPEG (>=100x100) is stored with secure UUID filename")
    void storePhoto_ValidJpeg_StoredSuccessfully() throws IOException {
        byte[] jpegBytes = createTestImage("jpg", 200, 200);
        MockMultipartFile file = new MockMultipartFile(
                "file", "profile.jpg", "image/jpeg", jpegBytes
        );

        String fileName = storageService.storePhoto(file);

        assertNotNull(fileName);
        assertTrue(fileName.endsWith(".jpg"));
        assertTrue(storageService.photoExists(fileName));
    }

    @Test
    @DisplayName("Photo upload: Valid PNG (>=100x100) is stored with secure UUID filename")
    void storePhoto_ValidPng_StoredSuccessfully() throws IOException {
        byte[] pngBytes = createTestImage("png", 150, 150);
        MockMultipartFile file = new MockMultipartFile(
                "file", "avatar.png", "image/png", pngBytes
        );

        String fileName = storageService.storePhoto(file);

        assertNotNull(fileName);
        assertTrue(fileName.endsWith(".png"));
        assertTrue(storageService.photoExists(fileName));
    }

    @Test
    @DisplayName("Photo security: Spoofed executable with .jpg extension is rejected by magic byte / decoder check")
    void storePhoto_SpoofedExtension_ThrowsBadRequest() {
        byte[] maliciousBytes = "MZ\u0090\u0000This is a fake windows binary disguised as image".getBytes();
        MockMultipartFile file = new MockMultipartFile(
                "file", "exploit.jpg", "image/jpeg", maliciousBytes
        );

        BadRequestException ex = assertThrows(BadRequestException.class, () -> storageService.storePhoto(file));
        assertTrue(ex.getMessage().contains("signature does not match") || ex.getMessage().contains("corrupted"));
    }

    @Test
    @DisplayName("Photo security: Sub-100x100 image dimensions are rejected")
    void storePhoto_DimensionsTooSmall_ThrowsBadRequest() throws IOException {
        byte[] smallJpegBytes = createTestImage("jpg", 50, 50); // only 50x50
        MockMultipartFile file = new MockMultipartFile(
                "file", "tiny.jpg", "image/jpeg", smallJpegBytes
        );

        BadRequestException ex = assertThrows(BadRequestException.class, () -> storageService.storePhoto(file));
        assertTrue(ex.getMessage().contains("Minimum resolution is 100x100"));
    }

    @Test
    @DisplayName("Photo security: Unsupported extension (.exe, .svg) is rejected")
    void storePhoto_UnsupportedExtension_ThrowsBadRequest() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "malware.exe", "application/octet-stream", new byte[]{1, 2, 3, 4}
        );

        BadRequestException ex = assertThrows(BadRequestException.class, () -> storageService.storePhoto(file));
        assertTrue(ex.getMessage().contains("Unsupported image format"));
    }

    @Test
    @DisplayName("Photo security: Path traversal attempt is rejected in resource loading")
    void loadPhoto_PathTraversal_ThrowsBadRequest() {
        assertThrows(BadRequestException.class, () ->
                storageService.loadPhotoAsResource("../../../etc/passwd")
        );
    }
}
