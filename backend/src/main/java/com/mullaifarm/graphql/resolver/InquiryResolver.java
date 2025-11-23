package com.mullaifarm.graphql.resolver;

import com.mullaifarm.entity.Inquiry;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.stereotype.Controller;

import java.time.format.DateTimeFormatter;

@Controller
public class InquiryResolver {
    
    @SchemaMapping(typeName = "Inquiry", field = "id")
    public String id(Inquiry inquiry) {
        return String.valueOf(inquiry.getId());
    }
    
    @SchemaMapping(typeName = "Inquiry", field = "puppyId")
    public String puppyId(Inquiry inquiry) {
        return String.valueOf(inquiry.getPuppyId());
    }
    
    @SchemaMapping(typeName = "Inquiry", field = "createdAt")
    public String createdAt(Inquiry inquiry) {
        return inquiry.getCreatedAt() != null 
            ? inquiry.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) 
            : "";
    }
    
    @SchemaMapping(typeName = "Inquiry", field = "whatsappUrl")
    public String whatsappUrl(Inquiry inquiry) {
        return inquiry.getWhatsappUrl();
    }
    
    @SchemaMapping(typeName = "Inquiry", field = "updatedAt")
    public String updatedAt(Inquiry inquiry) {
        return inquiry.getUpdatedAt() != null ? 
            inquiry.getUpdatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null;
    }
}
