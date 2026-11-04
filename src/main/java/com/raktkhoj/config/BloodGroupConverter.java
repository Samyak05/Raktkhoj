package com.raktkhoj.config;

import com.raktkhoj.domain.BloodGroup;
import org.springframework.core.convert.converter.Converter;
import org.springframework.stereotype.Component;

/** Lets @RequestParam("blood_group") accept "B+", "b+", or "B " (a decoded, unencoded plus). */
@Component
public class BloodGroupConverter implements Converter<String, BloodGroup> {
    @Override
    public BloodGroup convert(String source) {
        return BloodGroup.fromLabel(source);
    }
}
