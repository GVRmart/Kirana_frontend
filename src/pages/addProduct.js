import React, { useState } from "react";
import axios from "axios";
import AdminLayout from "./adminLayout";

const API_URL = process.env.REACT_APP_API_URL;

const AddProduct = () => {
  const [newProduct, setNewProduct] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    stock: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [excelFile, setExcelFile] = useState(null);
  const [activeTab, setActiveTab] = useState("addProduct");
  const [bulkMessage, setUploadMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const addProduct = async (e) => {
    e.preventDefault();

    if (!imageFile) {
      alert("❌ Please select an image.");
      return;
    }

    if (!newProduct.category) {
      alert("❌ Please select a category.");
      return;
    }

    const formData = new FormData();
    formData.append("title", newProduct.title);
    formData.append("description", newProduct.description);
    formData.append("price", newProduct.price);
    formData.append("stock", newProduct.stock);
    formData.append("category", newProduct.category);
    formData.append("image", imageFile);

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      await axios.post(`${API_URL}/api/products/addproduct`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert("✅ Product added successfully");

      setNewProduct({
        title: "",
        description: "",
        price: "",
        category: "",
        stock: "",
      });
      setImageFile(null);
      setPreviewUrl(null);
      const fileInput = document.getElementById("image-file-input");
      if (fileInput) fileInput.value = "";
    } catch (error) {
      console.error("Error adding product:", error);
      alert(error.response?.data?.message || "❌ Error adding product");
    } finally {
      setLoading(false);
    }
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();

    if (!excelFile) {
      setUploadMessage("❌ Please select an Excel file to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("file", excelFile);

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${API_URL}/api/products/upload-products-excel`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const { message, count } = response.data;

      setUploadMessage(`✅ ${count} product(s) uploaded successfully`);
      setExcelFile(null);
      const fileInput = document.getElementById("excel-file-input");
      if (fileInput) fileInput.value = "";
    } catch (error) {
      console.error("Error uploading file:", error);
      setUploadMessage(
        error.response?.data?.message ||
          "❌ An error occurred during bulk upload."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="p-4 sm:p-6 bg-white rounded-lg shadow-lg max-w-4xl w-full mx-auto mt-20">
        <div className="mb-6 flex flex-wrap gap-4 justify-center sm:justify-start">
          <button
            className={`px-4 py-2 rounded font-medium transition ${
              activeTab === "addProduct"
                ? "bg-blue-700 text-white"
                : "bg-blue-100 text-blue-700"
            }`}
            onClick={() => setActiveTab("addProduct")}
          >
            ➕ Add Single Product
          </button>
          <button
            className={`px-4 py-2 rounded font-medium transition ${
              activeTab === "bulkUpload"
                ? "bg-orange-700 text-white"
                : "bg-orange-100 text-orange-700"
            }`}
            onClick={() => setActiveTab("bulkUpload")}
          >
            📁 Bulk Upload
          </button>
        </div>

        {activeTab === "addProduct" && (
          <form onSubmit={addProduct} className="grid grid-cols-1 gap-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Add New Product
            </h2>

            <input
              type="text"
              placeholder="Title"
              value={newProduct.title}
              onChange={(e) =>
                setNewProduct({ ...newProduct, title: e.target.value })
              }
              className="w-full p-3 border rounded border-gray-300"
              required
            />

            <input
              id="image-file-input"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                setImageFile(file);
                if (file) setPreviewUrl(URL.createObjectURL(file));
              }}
              className="w-full p-3 border rounded border-gray-300"
              required
            />

            {previewUrl && (
              <img
                src={previewUrl}
                alt="Preview"
                className="w-40 h-40 object-cover rounded border"
              />
            )}

            <input
              type="number"
              placeholder="Stock"
              min="0"
              value={newProduct.stock}
              onChange={(e) =>
                setNewProduct({ ...newProduct, stock: e.target.value })
              }
              className="w-full p-3 border rounded border-gray-300"
              required
            />

            <textarea
              placeholder="Description"
              value={newProduct.description}
              onChange={(e) =>
                setNewProduct({ ...newProduct, description: e.target.value })
              }
              className="w-full p-3 border rounded border-gray-300"
              required
            ></textarea>

            <input
              type="number"
              placeholder="Price"
              min="0"
              value={newProduct.price}
              onChange={(e) =>
                setNewProduct({ ...newProduct, price: e.target.value })
              }
              className="w-full p-3 border rounded border-gray-300"
              required
            />

            <select
              value={newProduct.category}
              onChange={(e) =>
                setNewProduct({ ...newProduct, category: e.target.value })
              }
              className="w-full p-3 border rounded border-gray-300"
              required
            >
              <option value="" disabled>
                Select Category
              </option>
              <option value="RICE & GRAINS">RICE & GRAINS</option>
              <option value="SOAPS & SHAMPOOS">SOAPS & SHAMPOOS</option>
              <option value="OILS & GHEE">OILS & GHEE</option>
              <option value="SPICES & MASALAS">SPICES & MASALAS</option>
              <option value="PULSES & DALS">PULSES & DALS</option>
              <option value="FLOUR & ATTA">FLOUR & ATTA</option>
              <option value="TEA & COFFEE">TEA & COFFEE</option>
              <option value="SOAPS & SHAMPOOS">SOAPS & SHAMPOOS</option>
              <option value="SUGAR & JAGGERY">SUGAR & JAGGERY</option>
              <option value="DRY FRUITS">DRY FRUITS</option>
              <option value="POOJA KITS">POOJA KITS</option>
              <option value="DETERGENTS & CLEANERS">DETERGENTS & CLEANERS</option>
            </select>

            <button
              type="submit"
              disabled={loading}
              className={`${
                loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
              } text-white font-bold py-2 px-6 rounded w-full sm:w-fit`}
            >
              {loading ? "Submitting..." : "Submit Product"}
            </button>
          </form>
        )}

        {activeTab === "bulkUpload" && (
          <form onSubmit={handleBulkUpload} className="grid grid-cols-1 gap-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-2xl font-bold text-gray-800">
                Upload Products via Excel
              </h2>
              <a
                href="/product-upload-template.xlsx"
                download
                className="text-sm bg-gray-200 px-3 py-1 rounded text-gray-800 hover:bg-gray-300 transition"
              >
                ⬇️ Download Template
              </a>
            </div>

            <input
              id="excel-file-input"
              type="file"
              accept=".xlsx, .xls"
              onChange={(e) => setExcelFile(e.target.files[0])}
              className="w-full p-3 border rounded border-gray-300"
              required
            />

            {excelFile && (
              <p className="text-sm text-gray-600">
                Selected: {excelFile.name}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`${
                loading ? "bg-gray-400" : "bg-orange-600 hover:bg-orange-700"
              } text-white font-bold py-2 px-6 rounded w-full sm:w-fit`}
            >
              {loading ? "Uploading..." : "Upload File"}
            </button>

            {bulkMessage && (
              <p className="text-sm text-gray-700 mt-2">{bulkMessage}</p>
            )}
          </form>
        )}
      </div>
    </AdminLayout>
  );
};

export default AddProduct;
