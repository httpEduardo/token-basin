declare module "fs" {
  const fs: {
    readFileSync(path: string, encoding: string): string;
    writeFileSync(path: string, data: string): void;
  };
  export = fs;
}

declare const process: {
  argv: string[];
};
