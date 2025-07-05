import React, { useState } from 'react';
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
  Text,
  Box,
  FormLabel,
  Link,
  Spinner,
  useColorModeValue,
  FormControl,
  FormErrorMessage,
  useToast,
} from "@chakra-ui/react";
import axios from 'axios';


interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (userId: string) => void;
  onOpenSignup: () => void;
  setIsSignupModalOpen?: (isOpen: boolean) => void; // Optional prop to control visibility of other modals
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin,onOpenSignup,setIsSignupModalOpen }) => {
  const [username, setUsername] = useState('');
   const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
 const [emailError, setEmailError] = useState('');
  const toast = useToast();

  const validateEmail = (email: string) => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(email).toLowerCase());
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setIdentifier(email);
    if (email && !validateEmail(email)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError('');
    }
  };
 const handleLogin = async () => {
    if (!identifier || !password) {
      toast({
        title: "Error",
        description: "Please enter both identifier and password",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

      if (!validateEmail(identifier)) {
      setEmailError('Please enter a valid email address');
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch('https://rotating-cube-backend.onrender.com/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identifier,
          password
        }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();

      if (data.userId) {
        onLogin(data.userId);
        onClose();
        toast({
          title: "Login Successful",
          description: "You have been successfully logged in.",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Login Failed",
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

   const handleOpenSignup = () => {
    onClose(); // Close login modal
   setIsSignupModalOpen?.(true); // Open signup modal
    onOpenSignup(); // Open signup modal
  };
  return (
    <Modal isOpen={isOpen}  onClose={onClose} closeOnOverlayClick={false} isCentered>
      <ModalOverlay />
      <ModalContent 
        p="30px"
        boxShadow="lg"
      maxW="400px" bg='white' zIndex={40} m={'auto'} color='black' borderRadius="12">
        <ModalHeader fontSize="22px"
          fontWeight="bold"
          p="0"
          mb="10px"
          textAlign="left">
          MFA Protected Access
        </ModalHeader>

        <ModalBody p={0}>
          <Text mb={6}>Enter your credentials to access the system</Text>
          <VStack spacing={4}>
            <Box width="100%">
               <FormControl isInvalid={!!emailError} width="100%">
              <Text mb={7}>
                Email <Text as="span" color="red">*</Text>
              </Text>
              <Input
               placeholder="Enter your username/email"
               border="1px solid"
               borderRadius="4px"
               p="10px"
               width="100%"
               type="email"
               bg={useColorModeValue('white', 'gray.700')}
               color={useColorModeValue('black', 'white')}
               _focus={{background: useColorModeValue('white', 'gray.700'), borderColor: '#2e89ef'}}
                fontSize="14px"
                height="40px"
                 value={identifier}
                onChange={handleEmailChange}
              />
              <FormErrorMessage color='red'>{emailError}</FormErrorMessage>
              </FormControl>
            </Box>
            <Box width="100%" mt={14}>
              <Text mb={7}>
                Password <Text as="span" color="red">*</Text>
              </Text>
              <Input
                type="password"
                 fontSize="14px"
                height="40px"
                 border="1px solid"
               borderRadius="4px"
               bg={useColorModeValue('white', 'gray.700')}
               color={useColorModeValue('black', 'white')}
               _focus={{background: useColorModeValue('white', 'gray.700'), borderColor: '#2e89ef'}}
               p="10px"
               width="100%"
                placeholder="Enter your password"
                value={password}
                
                onChange={(e) => setPassword(e.target.value)}
              />
            </Box>
          </VStack>
        </ModalBody>

        <ModalFooter flexDirection="column" alignItems="stretch" p={0} mt={25}>
          <Button
            bg="#2e89ef"
            color="white"
            _hover={{ bg: "#1d73d0" }}
            height="40px"
            fontSize="15px"
             borderRadius="8px"
            fontWeight="semibold"
            mb="12px"
            onClick={handleLogin}
          >
            {isLoading ? (
              <>
               
                Logging in...
              </>
            ) : (
              'Login'
            )}
          </Button>
          <Button
            bg="white"
            color="black"
            border="1px solid #e2e8f0"
            _hover={{ bg: "#f7f7f7" }}
            height="40px"
              borderRadius="8px"
            fontSize="15px"
            fontWeight="semibold"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Text fontSize="sm" textAlign="center" mt={8}>
            New user?{' '}
            <Link color="#2e89ef" cursor={'pointer'} _hover={{textDecoration:'underline'}}  onClick={handleOpenSignup}>
              Register here
            </Link>
          </Text>
        </ModalFooter> 
      </ModalContent>
    </Modal>
  );
};

export default LoginModal;
