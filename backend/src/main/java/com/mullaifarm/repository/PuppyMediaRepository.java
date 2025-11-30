package com.mullaifarm.repository;

import com.mullaifarm.entity.PuppyMedia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PuppyMediaRepository extends JpaRepository<PuppyMedia, Long> {

    List<PuppyMedia> findByPuppyIdOrderByDisplayOrderAsc(Long puppyId);

    List<PuppyMedia> findByPuppyIdAndMediaTypeOrderByDisplayOrderAsc(Long puppyId, PuppyMedia.MediaType mediaType);

    PuppyMedia findByPuppyIdAndIsPrimaryTrue(Long puppyId);

    void deleteByPuppyId(Long puppyId);
}
