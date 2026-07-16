package com.scienceacademy.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

/**
 * File storage abstraction. Currently backed by local disk (see app.storage.local-base-path in
 * application.yml); the docker-compose stack also runs MinIO for a future S3-compatible backend
 * (app.storage.provider=s3), but that swap isn't wired up yet — everything writes to local disk
 * for now regardless of the provider setting.
 */
@Service
public class StorageService {

    private final Path basePath;

    public StorageService(@Value("${app.storage.local-base-path}") String basePath) {
        this.basePath = Path.of(basePath);
        try {
            Files.createDirectories(this.basePath);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /** Stores the file under a random-prefixed name inside the given subfolder; returns the relative storage path. */
    public String store(String subfolder, MultipartFile file) {
        try {
            Path dir = basePath.resolve(subfolder);
            Files.createDirectories(dir);

            String original = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "file");
            String safeName = UUID.randomUUID() + "-" + original.replaceAll("[^a-zA-Z0-9._-]", "_");
            Path target = dir.resolve(safeName);
            file.transferTo(target);

            return subfolder + "/" + safeName;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    public Resource load(String relativePath) {
        return new FileSystemResource(basePath.resolve(relativePath));
    }

    public void delete(String relativePath) {
        try {
            Files.deleteIfExists(basePath.resolve(relativePath));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
