package com.mullaifarm.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@Table(name = "inquiries")
@Data
@EqualsAndHashCode(callSuper = true)
@EntityListeners(AuditingEntityListener.class)
public class Inquiry extends BaseAuditEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long puppyId;
    private String name;
    private String email;
    private String phone;
    
    @Column(length = 1000)
    private String message;
    
    private String status = "PENDING";
    
    @Column(name = "whatsapp_url", length = 1000)
    private String whatsappUrl;
}

