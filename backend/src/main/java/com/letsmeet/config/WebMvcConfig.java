package com.letsmeet.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Value("${app.upload.dir:${UPLOAD_DIR:/var/letsmeet/uploads/photos}}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        Path photosPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        String photosLocation = "file:" + photosPath.toString().replace("\\", "/") + "/";

        registry.addResourceHandler("/uploads/photos/**")
                .addResourceLocations(photosLocation);

        Path parentPath = photosPath.getParent();
        if (parentPath != null) {
            String parentLocation = "file:" + parentPath.toString().replace("\\", "/") + "/";
            registry.addResourceHandler("/uploads/**")
                    .addResourceLocations(parentLocation);
        }
    }
}
