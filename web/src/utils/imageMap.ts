import crewneck from '../assets/crewneck.png'

const imageMap: Record<string, string> = {
  'crewneck.png': crewneck,
}

export function getImageAsset(imageName?: string) {
  if (!imageName) {
    return crewneck
  }

  if (imageName.startsWith('data:')) {
    return imageName
  }

  return imageMap[imageName] ?? crewneck
}
