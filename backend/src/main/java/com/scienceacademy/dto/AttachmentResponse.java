package com.scienceacademy.dto;

import com.scienceacademy.entity.HomeworkAttachment;

import java.util.UUID;

public record AttachmentResponse(UUID id, String fileName, String contentType) {
    public static AttachmentResponse from(HomeworkAttachment a) {
        return new AttachmentResponse(a.getId(), a.getFileName(), a.getContentType());
    }
}
