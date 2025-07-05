"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Button,
  Input,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Heading,
  Text,
  Flex,
  Select,
  Spinner,
  Stack,
} from "@chakra-ui/react";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from 'jspdf-autotable';
import { MdDownload } from "react-icons/md";
import { useRouter } from "next/navigation";
import { MdDelete, MdEdit, MdAdd, MdArrowBack } from "react-icons/md";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";

interface DataItem {
  my_row_id: number;
  Images: string;
  "Tool_Tip-non_executable": string;
  Executable_two_Letters: string;
  ToolTips: string;
  Status: string;
  "Number of times tip selected": number;
  "Executable Command": string;
}

export default function UpdatePage() {
  const [data, setData] = useState<DataItem[]>([]);
  const [newItem, setNewItem] = useState<Partial<DataItem>>({});
  const [editingItem, setEditingItem] = useState<DataItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<"csv" | "json" | "pdf">(
    "csv"
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 20;
  const toast = useToast();
  const router = useRouter();
  const { isOpen, onOpen, onClose } = useDisclosure();
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("https://rotating-cube-backend.onrender.com/api/data");
      if (!response.ok) {
        throw new Error("Failed to fetch data");
      }
      const result = await response.json();

      setData(result);
      console.log("Fetched data:", result);
      setTotalPages(Math.ceil(result.length / itemsPerPage));
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        title: "Error fetching data",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
    setIsLoading(false);
  };
  const getCurrentPageData = () => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return data.slice(startIndex, endIndex);
  };
  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };
  const handleEdit = (item: DataItem) => {
    setEditingItem(item);
    onOpen();
  };

  const handleSaveEdit = async () => {
    if (editingItem) {
      setIsEditing(true);
      try {
        const response = await fetch(
          `https://rotating-cube-backend.onrender.com/api/edit-entry/${editingItem.my_row_id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              Images: editingItem.Images,
              ToolTipNonExecutable: editingItem["Tool_Tip-non_executable"],
              ExecutableTwoLetters: editingItem.Executable_two_Letters,
              ToolTips: editingItem.ToolTips,
              Status: editingItem.Status,
              ExecutableCommand: editingItem["Executable Command"],
              NumberOfTimesSelected:
                editingItem["Number of times tip selected"],
            }),
          }
        );

        if (!response.ok) {
          throw new Error("Failed to update item");
        }

        await fetchData();
        toast({
          title: "Item updated successfully",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
        onClose();
      } catch (error) {
        console.error("Error updating item:", error);
        toast({
          title: "Error updating item",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      } finally {
        setIsEditing(false);
      }
    }
  };

  const handleDelete = async (id: number) => {
    setIsDeleting(true);
    try {
      const response = await fetch(
        `https://rotating-cube-backend.onrender.com/api/delete-entry/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete item");
      }

      await fetchData();
      toast({
        title: "Item deleted successfully",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error("Error deleting item:", error);
      toast({
        title: "Error deleting item",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAdd = async () => {
    setIsAdding(true);
    try {
      const response = await fetch("https://rotating-cube-backend.onrender.com/api/create-entry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Images: newItem.Images,
          ToolTipNonExecutable: newItem["Tool_Tip-non_executable"],
          ExecutableTwoLetters: newItem.Executable_two_Letters,
          ToolTips: newItem.ToolTips,
          Status: newItem.Status,
          ExecutableCommand: newItem["Executable Command"],
          NumberOfTimesSelected: newItem["Number of times tip selected"] || 0,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add item");
      }

      await fetchData();
      setNewItem({});
      toast({
        title: "Item added successfully",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error("Error adding item:", error);
      toast({
        title: "Error adding item",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsAdding(false);
    }
  };

 const handleDownload = (format: 'pdf' | 'csv' | 'json') => {
  switch (format) {
    case "csv":
      downloadCSV();
      break;
    case "json":
      downloadJSON();
      break;
    case "pdf":
      downloadPDF();
      break;
  }
};

  const downloadCSV = () => {
    const headers = [
      "Images",
      "Tool_Tip-non_executable",
      "Executable_two_Letters",
      "ToolTips",
      "Number of times tip selected",
      "Status",
      "Executable Command",
    ];
    const csvContent = [
      headers.join(","),
      ...data.map((item) =>
        [
          item.Images,
          item["Tool_Tip-non_executable"],
          item.Executable_two_Letters,
          item.ToolTips,
          item["Number of times tip selected"],
          item.Status,
          item["Executable Command"],
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "table_data.csv");
  };

  const downloadJSON = () => {
    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json" });
    saveAs(blob, "table_data.json");
  };

  

const downloadPDF = () => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Get current date and time
  const now = new Date();
  const dateTime = now.toLocaleString();

  // Function to add background, header, and footer to a page
  const addBackgroundAndHeader = (pageNumber: number) => {
    doc.setGState((doc as any).GState ? new (doc as any).GState({opacity: 0.2}) : {opacity: 0.2});
    doc.addImage("/images/aisc-background.png", "PNG", 0, 0, pageWidth, pageHeight);
    doc.setGState((doc as any).GState ? new (doc as any).GState({opacity: 1}) : {opacity: 1});

    if (pageNumber === 1) {
      // Add logo only on the first page
      doc.addImage("/images/aisc-logo.png", "PNG", 10, 10, 20, 20);
    }

    // Add title on all pages
    doc.setFontSize(18);
    doc.setTextColor(0, 0, 0);
   

    // Add date and time at the bottom left
    doc.setFontSize(10);
    doc.text(`Generated on: ${dateTime}`, 10, pageHeight - 10);

    // Add page number at the bottom right
    doc.text(`Page ${pageNumber}`, pageWidth - 20, pageHeight - 10);
  };

  // Add background and header to the first page
  addBackgroundAndHeader(1);

  // Use autoTable with didDrawPage callback
  autoTable(doc, {
    head: [
      [
        "Images",
        "Tool Tip-non executable",
        "Executable 2 Letters",
        "Tool Tips",
        "Number of times tip selected",
        "Status",
        "Executable Command",
      ],
    ],
    body: data.map((item) => [
      item.Images,
      item["Tool_Tip-non_executable"],
      item.Executable_two_Letters,
      item.ToolTips,
      item["Number of times tip selected"],
      item.Status,
      item["Executable Command"],
    ]),
    startY: 35,
    didDrawPage: (data) => {
      // Add background and header to each new page
      addBackgroundAndHeader(data.pageNumber);
    },
    styles: { textColor: [0, 0, 0] },
    margin: { top: 30, bottom: 20 }, // Adjust top and bottom margins to accommodate the header and footer
  });

  doc.save("execution_data.pdf");
};
  return (
    <Box  p={4} bg="gray.100" minHeight="100vh">
      <Heading as="h1" color="black" size="xl" mb={2}>
        World of AISC
      </Heading>
      <Text mb={4} fontSize="sm" color="black" opacity={0.75}>
        Edit or add new items to the database
      </Text>
      <Button
        onClick={() => router.push("/")}
        mb={4}
        colorScheme="blue"
        leftIcon={<MdArrowBack />}
      >
        Back to Home
      </Button>
      
<Box bg="white" borderRadius="md" overflowX="auto" boxShadow="md">
  {isLoading ? (
    <Flex justify="center" align="center" height="200px">
      <Spinner size="md" mr={2} color="blue.500" />
      <Text color="black" fontSize="lg">
        Loading data
      </Text>
    </Flex>
  ) : (
    <>
      <Table bg='white' variant="simple"   >
        <Thead>
          <Tr>
            <Th>Images</Th>
            <Th >Tool Tip-non executable</Th>
            <Th >Executable 2 Letters</Th>
            <Th>Tool Tips</Th>
            <Th>Number of times tip selected</Th>
            <Th>Status</Th>
            <Th >Executable Command</Th>
            <Th>Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {getCurrentPageData().map((item) => (
            <Tr
              color={item.Status === "Dark" ? "black" : "gray.600"}
              key={item.my_row_id}
            >
              <Td>{item.Images}</Td>
              <Td >{item["Tool_Tip-non_executable"]}</Td>
              <Td >{item.Executable_two_Letters}</Td>
              <Td>{item.ToolTips}</Td>
              <Td >{item["Number of times tip selected"]}</Td>
              <Td>{item.Status}</Td>
              <Td >{item["Executable Command"]}</Td>
              <Td>
                <Stack direction={{ base: "column", sm: "column" }} spacing={2}>
                  <Button
                    onClick={() => handleEdit(item)}
                    colorScheme="blue"
                    leftIcon={<MdEdit />}
                    size="sm"
                  >
                    Edit
                  </Button>
                  <Button
                    onClick={() => handleDelete(item.my_row_id)}
                    colorScheme="red"
                    leftIcon={<MdDelete />}
                    isDisabled={isDeleting}
                    size="sm"
                  >
                    {isDeleting ? "Deleting..." : "Delete"}
                  </Button>
                </Stack>
              </Td>
            </Tr>
          ))}
          <Tr>
            <Td>
              <Select
                color="black"
                border="1px solid"
                borderColor="gray.300"
                value={newItem.Images || ""}
                onChange={(e) =>
                  setNewItem({ ...newItem, Images: e.target.value })
                }
              >
                <option value="">Select an image</option>
                <option value="access.png">access.png</option>
                <option value="autonomy.png">autonomy.png</option>
                <option value="communication.png">communication.png</option>
                <option value="visual.png">visual.png</option>
                <option value="data.png">data.png</option>
                <option value="model.png">model.png</option>
              </Select>
            </Td>
            <Td display={{ base: "none", md: "table-cell" }}>
              <Select
                color="black"
                border="1px solid"
                borderColor="gray.300"
                value={newItem["Tool_Tip-non_executable"] || ""}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    "Tool_Tip-non_executable": e.target.value,
                  })
                }
              >
                <option value="">Select a tool tip</option>
                <option value="Access">Access</option>
                <option value="Autonomy">Autonomy</option>
                <option value="Communication">Communication</option>
                <option value="Visual">Visual</option>
                <option value="Data">Data</option>
                <option value="Model">Model</option>
              </Select>
            </Td>
            <Td display={{ base: "none", lg: "table-cell" }}>
              <Input
                color="black"
                border="1px solid"
                borderColor="gray.300"
                value={newItem.Executable_two_Letters || ""}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    Executable_two_Letters: e.target.value,
                  })
                }
              />
            </Td>
            <Td>
              <Input
                color="black"
                border="1px solid"
                borderColor="gray.300"
                value={newItem.ToolTips || ""}
                onChange={(e) =>
                  setNewItem({ ...newItem, ToolTips: e.target.value })
                }
              />
            </Td>
            <Td display={{ base: "none", xl: "table-cell" }}>
              {/* Number of times tip selected input is commented out as per your original code */}
            </Td>
            <Td>
              <Select
                color="black"
                border="1px solid"
                borderColor="gray.300"
                value={newItem.Status || ""}
                onChange={(e) =>
                  setNewItem({ ...newItem, Status: e.target.value })
                }
              >
                <option value="">Select status</option>
                <option value="Dark">Dark</option>
                <option value="Light">Light</option>
              </Select>
            </Td>
            <Td display={{ base: "none", lg: "table-cell" }}>
              <Input
                color="black"
                border="1px solid"
                borderColor="gray.300"
                value={newItem["Executable Command"] || ""}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    "Executable Command": e.target.value,
                  })
                }
              />
            </Td>
            <Td>
              <Button
                onClick={handleAdd}
                colorScheme="blue"
                leftIcon={isAdding ? <Spinner size="sm" /> : <MdAdd />}
                isDisabled={isAdding}
              >
                {isAdding ? "Adding..." : "Add"}
              </Button>
            </Td>
          </Tr>
        </Tbody>
      </Table>
      <Flex justify="space-between" align="center" p={4}>
        <Button
          onClick={handlePrevPage}
          isDisabled={currentPage === 1}
          bg="blue.300"
          _hover={{ bg: "blue.400" }}
          leftIcon={<MdChevronLeft />}
        >
          Previous
        </Button>
        <Text color="black" fontSize="md">
          Page {currentPage} of {totalPages}
        </Text>
        <Button
          onClick={handleNextPage}
          bg="blue.300"
          _hover={{ bg: "blue.400" }}
          isDisabled={currentPage === totalPages}
          rightIcon={<MdChevronRight />}
        >
          Next
        </Button>
      </Flex>
    </>
  )}
</Box>

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader bg="gray.50" color="black">Edit Item</ModalHeader>
          <ModalCloseButton />
          <ModalBody bg="gray.50" color="black">
            {editingItem && (
              <>
                <Select
                  mb={2}
                  color="black"
                  value={editingItem.Images}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, Images: e.target.value })
                  }
                >
                  <option value="">Select an image</option>
                  <option value="access.png">access.png</option>
                  <option value="autonomy.png">autonomy.png</option>
                  <option value="communication.png">communication.png</option>
                  <option value="visual.png">visual.png</option>
                  <option value="data.png">data.png</option>
                  <option value="model.png">model.png</option>
                </Select>
                <Select
                  mb={2}
                  color="black"
                  value={editingItem["Tool_Tip-non_executable"]}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      "Tool_Tip-non_executable": e.target.value,
                    })
                  }
                >
                  <option value="">Select a tool tip</option>
                  <option value="Access">Access</option>
                  <option value="Autonomy">Autonomy</option>
                  <option value="Communication">Communication</option>
                  <option value="Visual">Visual</option>
                  <option value="Data">Data</option>
                  <option value="Model">Model</option>
                </Select>
                <Input
                  mb={2}
                  color="black"
                  value={editingItem.Executable_two_Letters}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      Executable_two_Letters: e.target.value,
                    })
                  }
                  placeholder="Executable 2 Letters"
                />
                <Input
                  mb={2}
                  color="black"
                  value={editingItem.ToolTips}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, ToolTips: e.target.value })
                  }
                  placeholder="Tool Tips"
                />
                <Input
                  mb={2}
                  color="black"
                  type="number"
                  value={editingItem["Number of times tip selected"]}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      "Number of times tip selected": parseInt(e.target.value),
                    })
                  }
                  placeholder="Number of times tip selected"
                />
                <Select
                  mb={2}
                  color="black"
                  value={editingItem.Status}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, Status: e.target.value })
                  }
                >
                  <option value="">Select status</option>
                  <option value="Dark">Dark</option>
                  <option value="Light">Light</option>
                </Select>
                <Input
                  mb={2}
                  color="black"
                  value={editingItem["Executable Command"]}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      "Executable Command": e.target.value,
                    })
                  }
                  placeholder="Executable Command"
                />
              </>
            )}
          </ModalBody>
          <ModalFooter bg="gray.50" color="black">
            <Button
              colorScheme="blue"
              mr={3}
              onClick={handleSaveEdit}
              isDisabled={isEditing}
              leftIcon={isEditing ? <Spinner size="sm" /> : undefined}
            >
              {isEditing ? "Saving..." : "Save"}
            </Button>
            <Button bg='gray.400' _hover={{ bg: "gray.500" }} onClick={onClose}>Cancel</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      
<Flex justify="center" mt={4} align="center" wrap="wrap" gap={2}>
  <Button
    onClick={() => handleDownload('pdf')}
    colorScheme="green"
    leftIcon={<MdDownload />}
  >
    Download PDF
  </Button>
  <Button
    onClick={() => handleDownload('csv')}
   colorScheme="green"
    leftIcon={<MdDownload />}
  >
    Download CSV
  </Button>
  <Button
    onClick={() => handleDownload('json')}
    colorScheme="green"
    leftIcon={<MdDownload />}
  >
    Download JSON
  </Button>
</Flex>
    </Box>
  );
}
