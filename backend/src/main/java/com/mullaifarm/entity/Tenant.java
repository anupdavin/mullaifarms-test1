package com.mullaifarm.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "tenants")
@Data
public class Tenant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true)
    private String subdomain;
    
    private String name;
    private String email;
    private String phone;
    private Boolean active = true;
}

