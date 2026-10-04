package com.amoria.dto.request;

import com.amoria.entity.enums.MessageType;
import jakarta.validation.constraints.NotBlank;

public class SendMessageRequest {

    @NotBlank(message = "Message content is required")
    private String content;

    private MessageType messageType = MessageType.TEXT;
    private String attachmentUrl;
    private String attachmentCaption;
    private Long senderId;

    public Long getSenderId() { return senderId; }
    public void setSenderId(Long senderId) { this.senderId = senderId; }

    public SendMessageRequest() {}

    public SendMessageRequest(String content) {
        this.content = content;
    }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public MessageType getMessageType() { return messageType; }
    public void setMessageType(MessageType messageType) { this.messageType = messageType; }

    public String getAttachmentUrl() { return attachmentUrl; }
    public void setAttachmentUrl(String attachmentUrl) { this.attachmentUrl = attachmentUrl; }

    public String getAttachmentCaption() { return attachmentCaption; }
    public void setAttachmentCaption(String attachmentCaption) { this.attachmentCaption = attachmentCaption; }
}
