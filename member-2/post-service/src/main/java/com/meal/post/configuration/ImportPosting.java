package com.meal.post.configuration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.meal.post.entity.Post;
import com.meal.post.entity.PostForProduct;
import com.meal.post.repository.PostForProductRepository;
import com.meal.post.repository.PostRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.stereotype.Component;

import java.io.File;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ImportPosting {

    PostRepository postRepository;
    PostForProductRepository postForProductRepository;
    ObjectMapper objectMapper;

    @NonFinal
    private static final String PATH_FILE = "data-source/post";

    @Bean
    ApplicationRunner applicationRunner() {
        return _ -> {
            if (postForProductRepository.count() == 0 || postRepository.count() == 0) {
                posting();
                postForProduct();
            }
        };
    }

    // Posting for all user
    private void posting() throws IOException {
        File file = new File(PATH_FILE + "/post.json");

        if (!file.exists()) {
            return;
        }

        Post [] post = objectMapper.readValue(file, Post[].class);

        List<Post> newPost = Arrays.stream(post)
                .filter(posts -> posts.getId() != null)
                .toList();

        if (!newPost.isEmpty()) {
            postRepository.saveAll(newPost);
        }
    }

    // Post for product
    private void postForProduct() throws IOException {
        File file = new File(PATH_FILE + "/post_for_product.json");

        if (!file.exists()) {
            return;
        }

        PostForProduct[] post = objectMapper.readValue(file, PostForProduct[].class);

        List<PostForProduct> newPost = Arrays.stream(post)
                .filter(posts -> posts.getId() != null)
                .toList();

        if (!newPost.isEmpty()) {
            postForProductRepository.saveAll(newPost);
        }
    }
}
