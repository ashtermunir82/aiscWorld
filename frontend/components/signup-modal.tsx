"use client";

import type React from "react";
import { useState,useEffect,useRef } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  VStack,
  HStack,
  Text,
  Box,
  Select,
  FormControl,
  FormLabel,
  FormErrorMessage,
  SimpleGrid,
  Divider,
  useToast,
  Spinner,
} from "@chakra-ui/react";

interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignup: (formData: any) => void;
  onOpenLogin: () => void;
}

const SignupModal: React.FC<SignupModalProps> = ({
  isOpen,
  onClose,
  onSignup,
  onOpenLogin,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerificationSent, setIsVerificationSent] = useState(false);
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const toast = useToast();
   const [resendTimer, setResendTimer] = useState(15);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [formData, setFormData] = useState({
    id: "",
    email: "",
    password: "",
    fName: "",
    lName: "",
    companyName: "",
    phoneNumber: "",
    addressStreet: "",
    addressStreet2: "",
    city: "",
    state: "",
    country: "",
    zipcode: "",
    type: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.id.trim()) newErrors.id = "Username is required";
    else if (formData.id.length < 6)
      newErrors.id = "Username must be at least 6 characters";

    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email address";

    if (!formData.password.trim()) newErrors.password = "Password is required";
    else if (formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    if (!formData.fName.trim()) newErrors.fName = "First name is required";
    if (!formData.lName.trim()) newErrors.lName = "Last name is required";
    if (!formData.companyName.trim())
      newErrors.companyName = "Company name is required";
    if (!formData.phoneNumber.trim())
      newErrors.phoneNumber = "Phone number is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendVerificationCode = async () => {
    if (!formData.phoneNumber) {
      toast({
        title: "Error",
        description: "Please enter a phone number.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setIsSendingCode(true);
    try {
      const response = await fetch("http://localhost:5000/api/auth/send-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phoneNumber: formData.phoneNumber }),
      });

      if (!response.ok) {
        throw new Error("Failed to send verification code enter valid phone number");
      }

     setIsVerificationSent(true);
    setShowVerificationInput(true);
    setResendTimer(15);
      // Start the timer
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsVerificationSent(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      toast({
        title: "Verification Code Sent",
        description: "Please check your phone for the verification code.",
        status: "success",
        duration: 5000,
        isClosable: true,
      });
    } catch (error) {
      console.error("Error sending verification code:", error);
      toast({
        title: "Error",
        description: "Failed to send verification code. Enter valid phone number",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode) {
      toast({
        title: "Error",
        description: "Please enter the verification code.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/verify-code",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phoneNumber: formData.phoneNumber,
            code: verificationCode,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to verify code");
      }

      setIsPhoneVerified(true);
      toast({
        title: "Phone Verified",
        description: "Your phone number has been verified successfully.",
        status: "success",
        duration: 5000,
        isClosable: true,
      });
    } catch (error) {
      console.error("Error verifying code:", error);
      toast({
        title: "Error",
        description: "Failed to verify code. Please try again.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSignup = async () => {
    if (validateForm()) {
      setIsLoading(true);
      try {
        const response = await fetch(
          "https://rotating-cube-backend.onrender.com/api/register",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(formData),
          }
        );

        if (!response.ok) {
          throw new Error("Registration failed");
        }

        const data = await response.json();

        if (data.userId) {
          onSignup(data.userId);
          onClose();
          toast({
            title: "Registration Successful",
            description: "Your account has been created successfully.",
            status: "success",
            duration: 5000,
            isClosable: true,
          });
        } else {
          throw new Error("Registration failed");
        }
      } catch (error) {
        console.error("Registration error:", error);
        toast({
          title: "Registration Failed",
          description:
            "An error occurred during registration. Please try again.",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

   useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      closeOnOverlayClick={false}
      isCentered
      scrollBehavior="inside"
    >
      <ModalOverlay bg="blackAlpha.600" />
      <ModalContent
        p="40px"
        px="20px"
        maxW="500px"
        zIndex={40}
        m={"auto"}
        boxShadow="2xl"
        bg="white"
        color="black"
        borderRadius="16px"
        maxH="90vh"
      >
        <ModalHeader
          fontSize="28px"
          fontWeight="bold"
          p="0"
          mb="24px"
          textAlign="center"
        >
          Create Your Account
        </ModalHeader>

        <ModalBody p={0} overflowY="auto">
          <VStack spacing={8} align="stretch">
            {/* Account Information Section */}
            <Box>
              <Text
                fontSize="18px"
                fontWeight="bold"
                color="gray.700"
                mb={4}
                my={20}
              >
                Account Information
              </Text>
              <Divider mb={6} />

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <HStack
                  width={"100%"}
                  spacing={8}
                  justifyContent="space-between"
                  mb={4}
                >
                  <FormControl
                    width={"100%"}
                    isInvalid={!!errors.id}
                    isRequired
                  >
                    <FormLabel
                      fontSize="14px"
                      fontWeight="medium"
                      color="gray.700"
                    >
                      Username
                    </FormLabel>
                    <Input
                      name="id"
                      value={formData.id}
                      onChange={handleChange}
                      placeholder="Enter username"
                      border="1px solid"
                      borderRadius="4px"
                      p="10px"
                      width="100%"
                      fontSize="14px"
                      height="40px"
                      borderColor={errors.id ? "red.300" : "gray.200"}
                      _hover={{
                        borderColor: errors.id ? "red.400" : "gray.300",
                      }}
                      _focus={{
                        borderColor: "#2e89ef",
                        boxShadow: "0 0 0 1px #2e89ef",
                      }}
                      bg="white"
                      h="44px"
                    />
                    <FormErrorMessage color="red" fontSize="12px">
                      {errors.id}
                    </FormErrorMessage>
                  </FormControl>

                  <FormControl
                    width={"100%"}
                    isInvalid={!!errors.email}
                    isRequired
                  >
                    <FormLabel
                      fontSize="14px"
                      fontWeight="medium"
                      color="gray.700"
                    >
                      Email Address
                    </FormLabel>
                    <Input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter email address"
                      border="1px solid"
                      borderRadius="4px"
                      p="10px"
                      width="100%"
                      fontSize="14px"
                      height="40px"
                      borderColor={errors.email ? "red.300" : "gray.200"}
                      _hover={{
                        borderColor: errors.email ? "red.400" : "gray.300",
                      }}
                      _focus={{
                        borderColor: "#2e89ef",
                        boxShadow: "0 0 0 1px #2e89ef",
                      }}
                      bg="white"
                      h="44px"
                    />
                    <FormErrorMessage color="red" fontSize="12px">
                      {errors.email}
                    </FormErrorMessage>
                  </FormControl>
                </HStack>
              </SimpleGrid>

              <FormControl isInvalid={!!errors.password} isRequired mt={4}>
                <FormLabel fontSize="14px" fontWeight="medium" color="gray.700">
                  Password
                </FormLabel>
                <Input
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password (minimum 6 characters)"
                  border="1px solid"
                  borderRadius="4px"
                  p="10px"
                  width="100%"
                  fontSize="14px"
                  height="40px"
                  borderColor={errors.password ? "red.300" : "gray.200"}
                  _hover={{
                    borderColor: errors.password ? "red.400" : "gray.300",
                  }}
                  _focus={{
                    borderColor: "#2e89ef",
                    boxShadow: "0 0 0 1px #2e89ef",
                  }}
                  bg="white"
                  h="44px"
                />
                <FormErrorMessage color="red" fontSize="12px">
                  {errors.password}
                </FormErrorMessage>
              </FormControl>
            </Box>

            {/* Personal Information Section */}
            <Box>
              <Text
                fontSize="18px"
                fontWeight="bold"
                color="gray.700"
                mb={4}
                my={20}
              >
                Personal Information
              </Text>
              <Divider mb={6} />

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <HStack
                  width={"100%"}
                  spacing={8}
                  justifyContent="space-between"
                  mb={4}
                >
                  <FormControl
                    width={"100%"}
                    isInvalid={!!errors.fName}
                    isRequired
                  >
                    <FormLabel
                      fontSize="14px"
                      fontWeight="medium"
                      color="gray.700"
                    >
                      First Name
                    </FormLabel>
                    <Input
                      name="fName"
                      value={formData.fName}
                      onChange={handleChange}
                      placeholder="Enter first name"
                      border="1px solid"
                      borderRadius="4px"
                      p="10px"
                      width="100%"
                      fontSize="14px"
                      height="40px"
                      borderColor={errors.fName ? "red.300" : "gray.200"}
                      _hover={{
                        borderColor: errors.fName ? "red.400" : "gray.300",
                      }}
                      _focus={{
                        borderColor: "#2e89ef",
                        boxShadow: "0 0 0 1px #2e89ef",
                      }}
                      bg="white"
                      h="44px"
                    />
                    <FormErrorMessage color="red" fontSize="12px">
                      {errors.fName}
                    </FormErrorMessage>
                  </FormControl>

                  <FormControl
                    width={"100%"}
                    isInvalid={!!errors.lName}
                    isRequired
                  >
                    <FormLabel
                      fontSize="14px"
                      fontWeight="medium"
                      color="gray.700"
                    >
                      Last Name
                    </FormLabel>
                    <Input
                      name="lName"
                      value={formData.lName}
                      onChange={handleChange}
                      placeholder="Enter last name"
                      border="1px solid"
                      borderRadius="4px"
                      p="10px"
                      width="100%"
                      fontSize="14px"
                      height="40px"
                      borderColor={errors.lName ? "red.300" : "gray.200"}
                      _hover={{
                        borderColor: errors.lName ? "red.400" : "gray.300",
                      }}
                      _focus={{
                        borderColor: "#2e89ef",
                        boxShadow: "0 0 0 1px #2e89ef",
                      }}
                      bg="white"
                      h="44px"
                    />
                    <FormErrorMessage color="red" fontSize="12px">
                      {errors.lName}
                    </FormErrorMessage>
                  </FormControl>
                </HStack>

                <FormControl
                  width={"100%"}
                  isInvalid={!!errors.companyName}
                  isRequired
                >
                  <FormLabel
                    fontSize="14px"
                    fontWeight="medium"
                    color="gray.700"
                  >
                    Company Name
                  </FormLabel>
                  <Input
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    placeholder="Enter company name"
                    border="1px solid"
                    borderRadius="4px"
                    p="10px"
                    width="100%"
                    fontSize="14px"
                    height="40px"
                    borderColor={errors.companyName ? "red.300" : "gray.200"}
                    _hover={{
                      borderColor: errors.companyName ? "red.400" : "gray.300",
                    }}
                    _focus={{
                      borderColor: "#2e89ef",
                      boxShadow: "0 0 0 1px #2e89ef",
                    }}
                    bg="white"
                    h="44px"
                  />
                  <FormErrorMessage color="red" fontSize="12px">
                    {errors.companyName}
                  </FormErrorMessage>
                </FormControl>

                <FormControl
                  width={"100%"}
                  isInvalid={!!errors.phoneNumber}
                  isRequired
                >
                  <FormLabel
                    fontSize="14px"
                    fontWeight="medium"
                    color="gray.700"
                  >
                    Phone Number
                  </FormLabel>
                  <Input
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    border="1px solid"
                    borderRadius="4px"
                    p="10px"
                    width="100%"
                    fontSize="14px"
                    height="40px"
                    borderColor="gray.200"
                    _hover={{ borderColor: "gray.300" }}
                    _focus={{
                      borderColor: "#2e89ef",
                      boxShadow: "0 0 0 1px #2e89ef",
                    }}
                    bg="white"
                    h="44px"
                    isDisabled={isPhoneVerified}
                  />
                  <FormErrorMessage color="red" fontSize="12px">
                    {errors.phoneNumber}
                  </FormErrorMessage>
                </FormControl>

                {!isPhoneVerified && (
                  <Button
                  
                    onClick={handleSendVerificationCode}
                    isLoading={isSendingCode}
                    bg="#2e89ef"
                    color="white"
                    _hover={{ bg: "#1d73d0" }}
                    _active={{ bg: "#1a66b8" }}
                    _disabled={{ bg: "#808080" }}
                    borderRadius="12px"
                      mt={5}
                      mb={10}
                      p="10px"
                      width="150px"
                    loadingText="Sending..."
                    isDisabled={isVerificationSent || !formData.phoneNumber}
                  >
                   {isVerificationSent 
          ? `Resend Code (${resendTimer}s)` 
          : "Verify Phone"}
                  </Button>
                )}

               {showVerificationInput && !isPhoneVerified && (
                  <FormControl mt={4}>
                    <FormLabel
                      fontSize="14px"
                      fontWeight="medium"
                      color="gray.700"
                    >
                      Verification Code
                    </FormLabel>
                    <Input
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      placeholder="Enter verification code"
                      border="1px solid"
                      borderRadius="4px"
                      p="10px"
                      width="100%"
                      fontSize="14px"
                      height="40px"
                      borderColor="gray.200"
                      _hover={{ borderColor: "gray.300" }}
                      _focus={{
                        borderColor: "#2e89ef",
                        boxShadow: "0 0 0 1px #2e89ef",
                      }}
                      bg="white"
                      h="44px"
                    />
                  </FormControl>
                )}

                {showVerificationInput && !isPhoneVerified && (
                  <Button
                  
                    onClick={handleVerifyCode}
                    isLoading={isVerifying}
                    loadingText="Verifying..."
                     bg="#2e89ef"
                    color="white"
                    _hover={{ bg: "#1d73d0" }}
                    _active={{ bg: "#1a66b8" }}
                    _disabled={{ bg: "#808080" }}
                    borderRadius="12px"
                      mt={5}
                      mb={10}
                      p="10px"
                      width="150px"
                   
                    isDisabled={!verificationCode}
                  >
                    Submit Code
                  </Button>
                )}
              </SimpleGrid>

              <FormControl width={"100%"} mt={4}>
                <FormLabel fontSize="14px" fontWeight="medium" color="gray.700">
                  Account Type
                </FormLabel>
                <Select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  overflow="hidden"
                  placeholder="Select account type"
                  borderRadius="4px"
                  width="100%"
                  border="1px solid"
                  fontSize="14px"
                  height="40px"
                  borderColor="gray.200"
                  _hover={{ borderColor: "gray.300" }}
                  _focus={{
                    borderColor: "#2e89ef",
                    boxShadow: "0 0 0 1px #2e89ef",
                  }}
                  style={{ width: "100%" }}
                  bg="white"
                  h="44px"
                >
                  <option value="Supplier">Supplier</option>
                  <option value="Master">Master</option>
                  <option value="User">User</option>
                  <option value="Approver">Approver</option>
                  <option value="Authorizer">Authorizer</option>
                  <option value="Customer">Customer</option>
                </Select>
              </FormControl>
            </Box>

            {/* Address Information Section */}
            <Box>
              <Text
                fontSize="18px"
                fontWeight="bold"
                color="gray.700"
                mb={4}
                my={20}
              >
                Address Information
              </Text>
              <Divider mb={6} />

              <VStack spacing={4} align="stretch">
                <FormControl>
                  <FormLabel
                    fontSize="14px"
                    fontWeight="medium"
                    color="gray.700"
                  >
                    Street Address
                  </FormLabel>
                  <Input
                    name="addressStreet"
                    value={formData.addressStreet}
                    onChange={handleChange}
                    placeholder="Enter street address"
                    border="1px solid"
                    borderRadius="4px"
                    p="10px"
                    width="100%"
                    fontSize="14px"
                    height="40px"
                    borderColor="gray.200"
                    _hover={{ borderColor: "gray.300" }}
                    _focus={{
                      borderColor: "#2e89ef",
                      boxShadow: "0 0 0 1px #2e89ef",
                    }}
                    bg="white"
                    h="44px"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel
                    fontSize="14px"
                    fontWeight="medium"
                    color="gray.700"
                  >
                    Street Address 2 (Optional)
                  </FormLabel>
                  <Input
                    name="addressStreet2"
                    value={formData.addressStreet2}
                    onChange={handleChange}
                    placeholder="Apartment, suite, etc."
                    border="1px solid"
                    borderRadius="4px"
                    p="10px"
                    width="100%"
                    fontSize="14px"
                    height="40px"
                    borderColor="gray.200"
                    _hover={{ borderColor: "gray.300" }}
                    _focus={{
                      borderColor: "#2e89ef",
                      boxShadow: "0 0 0 1px #2e89ef",
                    }}
                    bg="white"
                    h="44px"
                  />
                </FormControl>

                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                  <FormControl>
                    <FormLabel
                      fontSize="14px"
                      fontWeight="medium"
                      color="gray.700"
                    >
                      City
                    </FormLabel>
                    <Input
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      border="1px solid"
                      borderRadius="4px"
                      p="10px"
                      width="100%"
                      fontSize="14px"
                      height="40px"
                      borderColor="gray.200"
                      _hover={{ borderColor: "gray.300" }}
                      _focus={{
                        borderColor: "#2e89ef",
                        boxShadow: "0 0 0 1px #2e89ef",
                      }}
                      bg="white"
                      h="44px"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel
                      fontSize="14px"
                      fontWeight="medium"
                      color="gray.700"
                    >
                      State/Province
                    </FormLabel>
                    <Input
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="Enter state"
                      border="1px solid"
                      borderRadius="4px"
                      p="10px"
                      width="100%"
                      fontSize="14px"
                      height="40px"
                      borderColor="gray.200"
                      _hover={{ borderColor: "gray.300" }}
                      _focus={{
                        borderColor: "#2e89ef",
                        boxShadow: "0 0 0 1px #2e89ef",
                      }}
                      bg="white"
                      h="44px"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel
                      fontSize="14px"
                      fontWeight="medium"
                      color="gray.700"
                    >
                      Country
                    </FormLabel>
                    <Input
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      placeholder="Enter country"
                      border="1px solid"
                      borderRadius="4px"
                      p="10px"
                      width="100%"
                      fontSize="14px"
                      height="40px"
                      borderColor="gray.200"
                      _hover={{ borderColor: "gray.300" }}
                      _focus={{
                        borderColor: "#2e89ef",
                        boxShadow: "0 0 0 1px #2e89ef",
                      }}
                      bg="white"
                      h="44px"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel
                      fontSize="14px"
                      fontWeight="medium"
                      color="gray.700"
                    >
                      ZIP/Postal Code
                    </FormLabel>
                    <Input
                      name="zipcode"
                      value={formData.zipcode}
                      onChange={handleChange}
                      placeholder="Enter ZIP code"
                      border="1px solid"
                      borderRadius="4px"
                      p="10px"
                      width="100%"
                      fontSize="14px"
                      height="40px"
                      borderColor="gray.200"
                      _hover={{ borderColor: "gray.300" }}
                      _focus={{
                        borderColor: "#2e89ef",
                        boxShadow: "0 0 0 1px #2e89ef",
                      }}
                      bg="white"
                      h="44px"
                    />
                  </FormControl>
                </SimpleGrid>
              </VStack>
            </Box>
          </VStack>
        </ModalBody>

        <ModalFooter flexDirection="column" alignItems="stretch" p={0} mt={8}>
          <VStack spacing={3} w="100%">
            <Button
              bg="#2e89ef"
              color="white"
              _hover={{ bg: "#1d73d0" }}
              _active={{ bg: "#1a66b8" }}
               _disabled={{ bg: "#808080" }}
              height="48px"
              fontSize="16px"
              borderRadius="12px"
              mt={10}
              fontWeight="semibold"
              w="100%"
              onClick={handleSignup}
              boxShadow="0 2px 4px rgba(46, 137, 239, 0.2)"
              isDisabled={!isPhoneVerified || isLoading}
            >
              {isLoading ? (
                <>
                  <Spinner size="md" color="white" mr={4} />
                  Creating Acc...
                </>
              ) : (
                "Create Account"
              )}
            </Button>

            <Button
              bg="white"
              color="gray.700"
              border="1px solid"
              mt={6}
              p="10px"
              borderColor="gray.200"
              _hover={{ bg: "gray.50", borderColor: "gray.300" }}
              _active={{ bg: "gray.100" }}
              height="48px"
              borderRadius="12px"
              fontSize="16px"
              fontWeight="semibold"
              w="100%"
              onClick={onClose}
            >
              Cancel
            </Button>

            <Box textAlign="center" pt={2}>
              <Text fontSize="14px" color="gray.600">
                Already have an account?{" "}
                <Text
                  as="button"
                  color="#2e89ef"
                  fontWeight="medium"
                  textDecoration="underline"
                  _hover={{ color: "#1d73d0" }}
                  onClick={onOpenLogin}
                >
                  Sign In
                </Text>
              </Text>
            </Box>
          </VStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default SignupModal;
