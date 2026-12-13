import fallbackImage from "../assets/unplugged.png";

export const getProductImageSource = (product, detail = false) => {
    const imageUrl = product && (
        detail ?
        product.imageUrl || product.imageThumbnailUrl :
        product.imageThumbnailUrl || product.imageUrl
    );

    return imageUrl || fallbackImage;
};

export const handleProductImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = fallbackImage;
};