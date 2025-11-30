package com.mullaifarm.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@Table(name = "puppies")
@Data
@EqualsAndHashCode(callSuper = true)
@EntityListeners(AuditingEntityListener.class)
public class Puppy extends BaseAuditEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String name;
    private String breed;

    @Min(value = 1, message = "Age must be at least 1 month")
    @Max(value = 12, message = "Puppies should be under 12 months")
    private Integer age;
    private Double price;

    @Column(length = 1000)
    private String description;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "video_url", length = 500)
    private String videoUrl;

    @Column(name = "background_image_url", length = 500)
    private String backgroundImageUrl;

    private Boolean available = true;

    @Column(name = "tenant_id")
    private Long tenantId;

    @OneToMany(mappedBy = "puppy", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("displayOrder ASC")
    private java.util.List<PuppyMedia> media = new java.util.ArrayList<>();
}
