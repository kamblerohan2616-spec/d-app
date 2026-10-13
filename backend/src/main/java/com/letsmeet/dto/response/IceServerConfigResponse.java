package com.letsmeet.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_EMPTY)
public class IceServerConfigResponse {

    private List<IceServer> iceServers;

    public IceServerConfigResponse() {}

    public IceServerConfigResponse(List<IceServer> iceServers) {
        this.iceServers = iceServers;
    }

    public List<IceServer> getIceServers() {
        return iceServers;
    }

    public void setIceServers(List<IceServer> iceServers) {
        this.iceServers = iceServers;
    }

    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    public static class IceServer {
        private List<String> urls;
        private String username;
        private String credential;

        public IceServer() {}

        public IceServer(List<String> urls) {
            this.urls = urls;
        }

        public IceServer(List<String> urls, String username, String credential) {
            this.urls = urls;
            this.username = username;
            this.credential = credential;
        }

        public List<String> getUrls() {
            return urls;
        }

        public void setUrls(List<String> urls) {
            this.urls = urls;
        }

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getCredential() {
            return credential;
        }

        public void setCredential(String credential) {
            this.credential = credential;
        }
    }
}
