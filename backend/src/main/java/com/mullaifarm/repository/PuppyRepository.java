package com.mullaifarm.repository;

import com.mullaifarm.entity.Puppy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PuppyRepository extends JpaRepository<Puppy, Long> {
    Optional<Puppy> findByName(String name);
    
    // Performance-optimized queries with indexes
    List<Puppy> findByBreed(String breed);
    
    List<Puppy> findByAvailable(Boolean available);
    
    List<Puppy> findByBreedAndAvailable(String breed, Boolean available);
    
    @Query("SELECT p FROM Puppy p WHERE p.price BETWEEN :minPrice AND :maxPrice AND p.available = true ORDER BY p.price ASC")
    List<Puppy> findByPriceRangeAndAvailable(@Param("minPrice") Double minPrice, @Param("maxPrice") Double maxPrice);
    
    @Query("SELECT p FROM Puppy p WHERE p.age BETWEEN :minAge AND :maxAge AND p.available = true ORDER BY p.age ASC")
    List<Puppy> findByAgeRangeAndAvailable(@Param("minAge") Integer minAge, @Param("maxAge") Integer maxAge);
    
    /**
     * Find all available puppies, newest first.
     * Note: Does not fetch media collection.
     */
    @Query("SELECT p FROM Puppy p WHERE p.available = true ORDER BY p.createdAt DESC")
    List<Puppy> findAvailablePuppiesOrderByNewest();

    /**
     * Find all available puppies and eagerly fetch their media collection to avoid
     * lazy initialization errors in GraphQL resolvers.
     */
    @Query("SELECT DISTINCT p FROM Puppy p LEFT JOIN FETCH p.media WHERE p.available = true ORDER BY p.createdAt DESC")
    List<Puppy> findAvailablePuppiesWithMediaOrderByNewest();

    /**
     * Find a puppy by id and eagerly fetch its media collection to avoid
     * lazy initialization errors in GraphQL resolvers.
     */
    @Query("SELECT p FROM Puppy p LEFT JOIN FETCH p.media WHERE p.id = :id")
    Optional<Puppy> findByIdWithMedia(@Param("id") Long id);
    
    @Query("SELECT DISTINCT p.breed FROM Puppy p WHERE p.available = true ORDER BY p.breed ASC")
    List<String> findDistinctAvailableBreeds();
    
    @Query("SELECT COUNT(p) FROM Puppy p WHERE p.available = true")
    Long countAvailablePuppies();
}

