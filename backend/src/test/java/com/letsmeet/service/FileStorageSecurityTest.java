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

    private byte[] createWebpVP8X(int width, int height) {
        byte[] data = new byte[32];
        data[0] = 'R'; data[1] = 'I'; data[2] = 'F'; data[3] = 'F';
        data[4] = 24; data[5] = 0; data[6] = 0; data[7] = 0;
        data[8] = 'W'; data[9] = 'E'; data[10] = 'B'; data[11] = 'P';
        data[12] = 'V'; data[13] = 'P'; data[14] = '8'; data[15] = 'X';
        data[16] = 10; data[17] = 0; data[18] = 0; data[19] = 0;
        int wMinus1 = width - 1;
        data[24] = (byte) (wMinus1 & 0xFF);
        data[25] = (byte) ((wMinus1 >> 8) & 0xFF);
        data[26] = (byte) ((wMinus1 >> 16) & 0xFF);
        int hMinus1 = height - 1;
        data[27] = (byte) (hMinus1 & 0xFF);
        data[28] = (byte) ((hMinus1 >> 8) & 0xFF);
        data[29] = (byte) ((hMinus1 >> 16) & 0xFF);
        return data;
    }

    private byte[] createWebpVP8L(int width, int height) {
        byte[] data = new byte[32];
        data[0] = 'R'; data[1] = 'I'; data[2] = 'F'; data[3] = 'F';
        data[4] = 24; data[5] = 0; data[6] = 0; data[7] = 0;
        data[8] = 'W'; data[9] = 'E'; data[10] = 'B'; data[11] = 'P';
        data[12] = 'V'; data[13] = 'P'; data[14] = '8'; data[15] = 'L';
        data[16] = 12; data[17] = 0; data[18] = 0; data[19] = 0;
        data[20] = 0x2F;
        int wMinus1 = width - 1;
        int hMinus1 = height - 1;
        data[21] = (byte) (wMinus1 & 0xFF);
        data[22] = (byte) (((wMinus1 >> 8) & 0x3F) | ((hMinus1 & 0x03) << 6));
        data[23] = (byte) ((hMinus1 >> 2) & 0xFF);
        data[24] = (byte) ((hMinus1 >> 10) & 0x0F);
        return data;
    }

    private byte[] createWebpVP8(int width, int height) {
        byte[] data = new byte[32];
        data[0] = 'R'; data[1] = 'I'; data[2] = 'F'; data[3] = 'F';
        data[4] = 24; data[5] = 0; data[6] = 0; data[7] = 0;
        data[8] = 'W'; data[9] = 'E'; data[10] = 'B'; data[11] = 'P';
        data[12] = 'V'; data[13] = 'P'; data[14] = '8'; data[15] = ' ';
        data[16] = 10; data[17] = 0; data[18] = 0; data[19] = 0;
        data[20] = 0; data[21] = 0; data[22] = 0;
        data[23] = (byte) 0x9D; data[24] = 0x01; data[25] = 0x2A;
        data[26] = (byte) (width & 0xFF);
        data[27] = (byte) ((width >> 8) & 0x3F);
        data[28] = (byte) (height & 0xFF);
        data[29] = (byte) ((height >> 8) & 0x3F);
        return data;
    }

    @Test
    @DisplayName("Photo upload: Valid WebP VP8X format (>=100x100) is accepted")
    void storePhoto_ValidWebpVP8X_Success() {
        byte[] webp = createWebpVP8X(250, 300);
        MockMultipartFile file = new MockMultipartFile("file", "image.webp", "image/webp", webp);
        String saved = storageService.storePhoto(file);
        assertNotNull(saved);
        assertTrue(saved.endsWith(".webp"));
    }

    @Test
    @DisplayName("Photo upload: Valid WebP VP8L lossless format (>=100x100) is accepted")
    void storePhoto_ValidWebpVP8L_Success() {
        byte[] webp = createWebpVP8L(150, 200);
        MockMultipartFile file = new MockMultipartFile("file", "image.webp", "image/webp", webp);
        String saved = storageService.storePhoto(file);
        assertNotNull(saved);
        assertTrue(saved.endsWith(".webp"));
    }

    @Test
    @DisplayName("Photo upload: Valid WebP VP8 lossy format (>=100x100) is accepted")
    void storePhoto_ValidWebpVP8_Success() {
        byte[] webp = createWebpVP8(200, 200);
        MockMultipartFile file = new MockMultipartFile("file", "image.webp", "image/webp", webp);
        String saved = storageService.storePhoto(file);
        assertNotNull(saved);
        assertTrue(saved.endsWith(".webp"));
    }

    @Test
    @DisplayName("Photo upload: WebP VP8X below minimum resolution (50x50) is rejected")
    void storePhoto_WebpVP8X_TooSmall_ThrowsBadRequest() {
        byte[] webp = createWebpVP8X(50, 50);
        MockMultipartFile file = new MockMultipartFile("file", "small.webp", "image/webp", webp);
        BadRequestException ex = assertThrows(BadRequestException.class, () -> storageService.storePhoto(file));
        assertTrue(ex.getMessage().contains("Minimum resolution is 100x100 pixels"));
    }

    @Test
    @DisplayName("Photo upload: WebP VP8L with invalid signature byte is rejected")
    void storePhoto_WebpVP8L_InvalidSignature_ThrowsBadRequest() {
        byte[] webp = createWebpVP8L(200, 200);
        webp[20] = 0x00; // invalid signature (must be 0x2F)
        MockMultipartFile file = new MockMultipartFile("file", "bad.webp", "image/webp", webp);
        BadRequestException ex = assertThrows(BadRequestException.class, () -> storageService.storePhoto(file));
        assertTrue(ex.getMessage().contains("Invalid VP8L lossless signature byte"));
    }

    @Test
    @DisplayName("Photo upload: WebP VP8 lossy with corrupted frame sync code is rejected")
    void storePhoto_WebpVP8_CorruptedSync_ThrowsBadRequest() {
        byte[] webp = createWebpVP8(200, 200);
        webp[23] = 0x00; // corrupt sync code
        MockMultipartFile file = new MockMultipartFile("file", "bad.webp", "image/webp", webp);
        BadRequestException ex = assertThrows(BadRequestException.class, () -> storageService.storePhoto(file));
        assertTrue(ex.getMessage().contains("Invalid VP8 lossy frame sync code"));
    }

    @Test
    @DisplayName("Photo upload: WebP header too short (< 30 bytes) is rejected")
    void storePhoto_WebpHeaderTooShort_ThrowsBadRequest() {
        byte[] webp = new byte[20];
        webp[0] = 'R'; webp[1] = 'I'; webp[2] = 'F'; webp[3] = 'F';
        webp[8] = 'W'; webp[9] = 'E'; webp[10] = 'B'; webp[11] = 'P';
        MockMultipartFile file = new MockMultipartFile("file", "short.webp", "image/webp", webp);
        BadRequestException ex = assertThrows(BadRequestException.class, () -> storageService.storePhoto(file));
        assertTrue(ex.getMessage().contains("Header too short"));
    }

    @Test
    @DisplayName("Photo upload: Unsupported WebP chunk type is rejected")
    void storePhoto_WebpUnsupportedChunk_ThrowsBadRequest() {
        byte[] webp = createWebpVP8X(200, 200);
        webp[12] = 'V'; webp[13] = 'P'; webp[14] = '8'; webp[15] = 'Z';
        MockMultipartFile file = new MockMultipartFile("file", "bad_chunk.webp", "image/webp", webp);
        BadRequestException ex = assertThrows(BadRequestException.class, () -> storageService.storePhoto(file));
        assertTrue(ex.getMessage().contains("unsupported or corrupted"));
    }
}
