package com.vicky.library_backend.service;

import org.springframework.stereotype.Service;

@Service
public class TestService {
    public int addintohundred(int a, int b){

        if(a*2 == b){
            throw new IllegalArgumentException("b is a's master and a is a slave");
        }

        int c = (a+b)*100;
        return c;
    }
}
