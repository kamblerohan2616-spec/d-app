package com.letsmeet.dto.response;

import com.letsmeet.entity.enums.MessageType;
import java.time.LocalDateTime;

public class MessageResponse {
    private Long id;
    private Long matchId;
    private Long senderId;
    private String senderName;
    private boolean isMe;
    private String content;
    private MessageType messageType;
    private String attachmentUrl;
    private String attachmentCaption;
    private boolean isRead;
    private String time;
    private LocalDateTime timestamp;

    public MessageResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getMatchId() { return matchId; }
    public void setMatchId(Long matchId) { this.matchId = matchId; }

    public Long getSenderId() { return senderId; }
    public void setSenderId(Long senderId) { this.senderId = senderId; }

    public String getSenderName() { return senderName; }
    public void setSenderName(String senderName) { this.senderName = senderName; }

    public boolean isMe() { return isMe; }
    public void setMe(boolean me) { isMe = me; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public MessageType getMessageType() { return messageType; }
    public void setMessageType(MessageType messageType) { this.messageType = messageType; }

    public String getAttachmentUrl() { return attachmentUrl; }
    public void setAttachmentUrl(String attachmentUrl) { this.attachmentUrl = attachmentUrl; }

    public String getAttachmentCaption() { return attachmentCaption; }
    public void setAttachmentCaption(String attachmentCaption) { this.attachmentCaption = attachmentCaption; }

    public boolean isRead() { return isRead; }
    public void setRead(boolean read) { isRead = read; }

    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
