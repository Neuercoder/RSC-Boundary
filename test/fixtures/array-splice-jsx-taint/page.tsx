import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  let boundedValue = value;
  boundedValue = process.env.PRIVATE_VALUE;
  boundedValue = process.env.PRIVATE_TWO;
  boundedValue = process.env.PRIVATE_THREE;
  boundedValue = process.env.PRIVATE_FOUR;
  const method = "splice";
  const stored = [<span>{value}</span>];
  const custom = { splice: () => "public" };
  return <>
    <Client
      receiver={[<span>{value}</span>, "public"].splice(0, 1)}
      bracket={[<span>{value}</span>]["splice"](0, 1)}
      parenthesized={(([<span>{value}</span>])["splice"])(0, 1)}
      nested={[[{ content: <span>{value}</span> }]].splice(0, 1)}
      spread={[...[<span>{value}</span>]].splice(0, 1)}
      nestedCall={[[1].map(() => <span>{value}</span>)].splice(0, 1)}
      attribute={[<div data-value={value} />].splice(0, 1)}
      conservative={[<span>{value}</span>, "public"].splice(1, 1)}
      holes={[, <span>{value}</span>].splice(0, 1)}
      multiple={[<span>{value}</span>, <b>{value}</b>].splice(0, 1)}
      scalar={[value].splice(0, 1)}
      noArguments={[<span>{value}</span>].splice()}
      zeroDelete={[<span>{value}</span>].splice(0, 0)}
      spreadArguments={[<span>{value}</span>].splice(...[0, 1])}
      bounded={[<span>{boundedValue}</span>].splice(-1)}
    />
    <Client {...{ content: [<span>{value}</span>].splice(0, 1) }} />
    <Client>{[<span>{value}</span>].splice(0, 1)}</Client>
    <Client
      insertionOnly={["public"].splice(0, 0, <span>{value}</span>)}
      spreadInsertion={["public"].splice(0, 0, ...[<span>{value}</span>])}
      startOnly={["public"].splice(<span>{value}</span>, 1)}
      deleteOnly={["public"].splice(0, <span>{value}</span>)}
      clean={["public", <span>safe</span>].splice(0, 1)}
      empty={[].splice(() => <span>{value}</span>)}
      sparse={[, ,].splice(0, 1)}
      callbackOnly={["public"].splice(() => <span>{value}</span>)}
      argumentOnly={["public"].splice(<span>{value}</span>)}
      extraOnly={["public"].splice(Boolean, null, <span>{value}</span>)}
      spreadOnly={["public"].splice(...[() => <span>{value}</span>])}
      storedFunction={[() => <span>{value}</span>].splice(0, 1)}
      nestedFunction={[[() => <span>{value}</span>]].splice(0, 1)}
      discarded={[(<span>{value}</span>, "public")].splice(0, 1)}
      identifier={stored.splice(0, 1)}
      custom={custom.splice(<span>{value}</span>)}
      dynamic={[<span>{value}</span>][method]()}
      template={[<span>{value}</span>][`splice`]()}
      computed={[<span>{value}</span>]["sp" + "lice"]()}
      chained={[<span>{value}</span>].splice(0, 1).splice(0, 1)}
    />
  </>;
}
