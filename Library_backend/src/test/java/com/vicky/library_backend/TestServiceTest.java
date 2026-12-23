package com.vicky.library_backend;

import com.vicky.library_backend.service.TestService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

public class TestServiceTest {

    TestService testService = new TestService();

    @Test
    void testAdd(){
        //arrange
        int a = 10;
        int b = 20;

        //act

        int d = testService.addintohundred(a, b);

        //assert
        assertEquals(3000, d);
    }

    @Test
    void isAanigga(){
        IllegalArgumentException isit =
                assertThrows(IllegalArgumentException.class,
                        () -> testService.addintohundred(10,20)
                );
        assertEquals("b is a's master and a is a slave", isit.getMessage());
    }
}
