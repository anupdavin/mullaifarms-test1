package com.mullaifarm.dto;

import lombok.Data;

@Data
public class PuppyInput {
    private String name;
    private String breed;
    private Integer age;
    private Double price;
    private String description;
    private String imageUrl;
    private String videoUrl;
    private String backgroundImageUrl;
    private Boolean available;
}

