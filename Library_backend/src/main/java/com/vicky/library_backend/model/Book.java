package com.vicky.library_backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;

@AllArgsConstructor
@Entity
@Table(name = "book")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "book_id")
    private Long bookId;

    @Column(nullable = false)
    private String title;

    @Column(unique = true,nullable = false)
    private Long isbn;

    @Column(nullable = false)
    private String publisher;

    private Integer year;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private Integer totalbooks;

    @Column(nullable = false)
    private Integer availablebooks;

    public Book() {}

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Long getIsbn() {
        return isbn;
    }

    public void setIsbn(Long isbn) {
        this.isbn = isbn;
    }

    public String getPublisher() {
        return publisher;
    }

    public void setPublisher(String publisher) {
        this.publisher = publisher;
    }

    public Integer getYear() {
        return year;
    }

    public void setYear(Integer year) {
        this.year = year;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Integer getTotalbooks() {
        return totalbooks;
    }

    public void setTotalbooks(Integer totalbooks) {
        this.totalbooks = totalbooks;
    }

    public Integer getAvailablebooks() {
        return availablebooks;
    }

    public void setAvailablebooks(Integer availablebooks) {
        this.availablebooks = availablebooks;
    }
}
