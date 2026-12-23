package com.vicky.library_backend;


import com.vicky.library_backend.model.Book;
import com.vicky.library_backend.repository.BookRepository;
import com.vicky.library_backend.service.BookService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class BookServiceTest {
    @Mock
    private BookRepository bookRepository;

    @InjectMocks
    private BookService bookService;

    @Test
    void isTheIdReal(){
        //arrange
        Book book = new Book(1L , "HeadFirstJava" , 9781043321819L , "OReillyMedia" , 2005 , "Programming" , 12 , 12);
        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));

        //act
        Optional<Book> actualResult = bookService.findById(1L);

        //assert
        assertEquals("HeadFirstJava", actualResult.get().getTitle());
        assertEquals(9781043321819L,actualResult.get().getIsbn());


    }
}
