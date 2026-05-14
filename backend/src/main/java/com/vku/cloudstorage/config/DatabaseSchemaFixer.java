package com.vku.cloudstorage.config;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DatabaseSchemaFixer {

    private final JdbcTemplate jdbcTemplate;

    @PostConstruct
    public void fixSchema() {
        try {
            System.out.println("Checking database schema for missing columns...");
            
            // Add is_starred column if missing
            jdbcTemplate.execute("ALTER TABLE file_items ADD COLUMN IF NOT EXISTS is_starred BOOLEAN DEFAULT FALSE");
            
            // Add is_favorite column if missing
            jdbcTemplate.execute("ALTER TABLE file_items ADD COLUMN IF NOT EXISTS is_favorite BOOLEAN DEFAULT FALSE");
            
            System.out.println("Database schema check completed successfully.");
        } catch (Exception e) {
            System.err.println("Error fixing database schema: " + e.getMessage());
        }
    }
}
