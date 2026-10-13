package com.letsmeet.entity.enums;

public enum Gender {
    FEMALE,
    MALE,
    NON_BINARY,
    OTHER;

    public Gender getOpposite() {
        if (this == MALE) return FEMALE;
        if (this == FEMALE) return MALE;
        return OTHER;
    }
}