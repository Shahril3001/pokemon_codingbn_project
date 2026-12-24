import { useState } from "react";

export default function PracticeCounter() {
  const [count, setCount] = useState(0);
  function addOne() {
    setCount(previousCount => previousCount + 1);
  }
  function minusOne() {
    setCount(previousCount => previousCount - 1);
  }
    function resetNum() {
    setCount(0);
  }
  return (
    <div className="m-4 rounded-lg border-2 border-gray-800 p-4 w-1/2 mx-auto">
      <p>Practice count: {count}</p>
      <button className="px-4 py-2 mr-4 ml-4 bg-black rounded-lg text-white" type="button" onClick={minusOne}>-1</button>
      <button className="px-4 py-2 mr-4 ml-4 bg-black rounded-lg text-white" type="button" onClick={addOne}>+1</button>
      <button className="px-4 py-2 mr-4 ml-4 bg-red-500 rounded-lg text-white" type="button" onClick={resetNum}>Reset</button>
    </div>
  );
}